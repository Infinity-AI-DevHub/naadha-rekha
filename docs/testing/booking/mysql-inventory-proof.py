"""NR-004 isolated SQL proof, not the live checkout implementation."""
import concurrent.futures
import pathlib
import subprocess
import tempfile
import threading

BIN = pathlib.Path("/opt/homebrew/opt/mysql@8.4/bin")

with tempfile.TemporaryDirectory(prefix="naada-booking-proof-") as temp:
    root = pathlib.Path(temp)
    socket = str(root / "mysql.sock")
    subprocess.run(
        [str(BIN / "mysqld"), "--no-defaults", "--initialize-insecure",
         f"--datadir={root / 'data'}"],
        check=True, capture_output=True,
    )
    subprocess.run(
        [str(BIN / "mysqld"), "--no-defaults", "--daemonize", "--skip-networking",
         "--mysqlx=OFF", f"--datadir={root / 'data'}", f"--socket={socket}",
         f"--pid-file={root / 'mysql.pid'}", f"--log-error={root / 'mysql.log'}"],
        check=True, capture_output=True,
    )

    client = [
        str(BIN / "mysql"), "--no-defaults", "--protocol=socket",
        f"--socket={socket}", "-uroot", "--batch", "--skip-column-names",
    ]

    def sql(statement):
        return subprocess.run(
            client, input=statement, text=True, capture_output=True,
            check=True, timeout=15,
        ).stdout.strip()

    def race(commands):
        barrier = threading.Barrier(len(commands))

        def execute(command):
            barrier.wait(timeout=10)
            return sql(command)

        with concurrent.futures.ThreadPoolExecutor(max_workers=len(commands)) as pool:
            return list(pool.map(execute, commands))

    try:
        version = sql("SELECT VERSION();")
        sql("""
          CREATE DATABASE fixture;
          USE fixture;
          CREATE TABLE pool (
            id INT PRIMARY KEY,
            capacity INT NOT NULL,
            available INT NOT NULL,
            held INT NOT NULL DEFAULT 0,
            committed INT NOT NULL DEFAULT 0,
            CHECK (available >= 0 AND held >= 0 AND committed >= 0),
            CHECK (available + held + committed = capacity)
          ) ENGINE=InnoDB;
          CREATE TABLE reservation (
            operation_id INT PRIMARY KEY,
            pool_id INT NOT NULL,
            FOREIGN KEY (pool_id) REFERENCES pool(id)
          ) ENGINE=InnoDB;
          CREATE TABLE admission (
            ticket_id INT PRIMARY KEY,
            redeemed_at DATETIME(6) NULL
          ) ENGINE=InnoDB;
          INSERT INTO pool (id, capacity, available) VALUES (1,1,1),(2,10,10),(3,1,1);
          INSERT INTO admission (ticket_id) VALUES (1);
        """)

        def reserve(operation, pool, qty):
            return f"""
              USE fixture;
              START TRANSACTION;
              UPDATE pool SET available=available-{qty}, held=held+{qty}
                WHERE id={pool} AND available>={qty};
              SET @changed=ROW_COUNT();
              INSERT INTO reservation (operation_id, pool_id)
                SELECT {operation}, {pool} WHERE @changed=1;
              COMMIT;
              SELECT @changed;
            """

        results = race([reserve(i, 1, 1) for i in range(1, 33)])
        assert results.count("1") == 1 and results.count("0") == 31, results
        assert sql("USE fixture; SELECT available,held FROM pool WHERE id=1;") == "0\t1"
        assert sql("USE fixture; SELECT COUNT(*) FROM reservation WHERE pool_id=1;") == "1"
        print(f"MySQL {version}: final ticket, 1 committed reservation and 31 unavailable")

        results = race([reserve(i, 2, 3) for i in range(100, 116)])
        assert results.count("1") == 3 and results.count("0") == 13, results
        assert sql("USE fixture; SELECT available,held FROM pool WHERE id=2;") == "1\t9"
        assert sql("USE fixture; SELECT COUNT(*) FROM reservation WHERE pool_id=2;") == "3"
        print("Concurrent 3-ticket requests against 10 units: 9 held and 1 available")

        sql("""
          USE fixture;
          START TRANSACTION;
          UPDATE pool SET available=0,held=1 WHERE id=3;
          INSERT INTO reservation VALUES (200,3);
        """)
        assert sql("USE fixture; SELECT available,held FROM pool WHERE id=3;") == "1\t0"
        assert sql("USE fixture; SELECT COUNT(*) FROM reservation WHERE pool_id=3;") == "0"
        print("Client disconnect before commit: inventory and reservation both rolled back")

        scan = """
          USE fixture;
          UPDATE admission SET redeemed_at=UTC_TIMESTAMP(6)
            WHERE ticket_id=1 AND redeemed_at IS NULL;
          SELECT ROW_COUNT();
        """
        results = race([scan] * 16)
        assert results.count("1") == 1 and results.count("0") == 15, results
        print("Concurrent conditional redemption: 1 accepted and 15 already redeemed")
    finally:
        subprocess.run(
            [str(BIN / "mysqladmin"), "--no-defaults", f"--socket={socket}",
             "-uroot", "shutdown"],
            check=True, capture_output=True, timeout=15,
        )
