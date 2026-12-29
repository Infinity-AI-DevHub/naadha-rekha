CREATE TABLE `TicketAlert` (
    `channel` VARCHAR(12) NOT NULL,
    `contact` VARCHAR(254) NOT NULL,
    `source` VARCHAR(20) NOT NULL,
    `consent` VARCHAR(160) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX `TicketAlert_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`channel`, `contact`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin ENGINE=InnoDB;

CREATE TABLE `CampaignCount` (
    `source` VARCHAR(20) NOT NULL,
    `event` VARCHAR(20) NOT NULL,
    `count` INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (`source`, `event`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin ENGINE=InnoDB;
