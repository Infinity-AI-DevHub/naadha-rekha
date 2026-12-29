-- CreateTable
CREATE TABLE `BookingInventoryPool` (
    `id` VARCHAR(64) NOT NULL,
    `capacity` INTEGER NOT NULL,
    `available` INTEGER NOT NULL,
    `held` INTEGER NOT NULL DEFAULT 0,
    `committed` INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT `BookingInventoryPool_capacity_check` CHECK (
        capacity >= 0 AND available >= 0 AND held >= 0 AND committed >= 0
        AND available + held + committed = capacity
    ),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;

-- CreateTable
CREATE TABLE `BookingHoldRequest` (
    `subjectId` VARCHAR(64) NOT NULL,
    `key` VARCHAR(64) NOT NULL,
    `poolId` VARCHAR(64) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `outcome` ENUM('RESERVED', 'UNAVAILABLE') NULL,

    CONSTRAINT `BookingHoldRequest_quantity_check` CHECK (quantity > 0),
    PRIMARY KEY (`subjectId`, `key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;

-- CreateTable
CREATE TABLE `BookingHold` (
    `id` CHAR(36) NOT NULL,
    `subjectId` VARCHAR(64) NOT NULL,
    `requestKey` VARCHAR(64) NOT NULL,
    `poolId` VARCHAR(64) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `state` ENUM('HELD', 'EXPIRED') NOT NULL DEFAULT 'HELD',
    `createdAt` DATETIME(3) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `expiredAt` DATETIME(3) NULL,

    INDEX `BookingHold_state_expiresAt_id_idx`(`state`, `expiresAt`, `id`),
    INDEX `BookingHold_poolId_idx`(`poolId`),
    UNIQUE INDEX `BookingHold_subjectId_requestKey_key`(`subjectId`, `requestKey`),
    CONSTRAINT `BookingHold_integrity_check` CHECK (
        quantity > 0 AND expiresAt > createdAt
        AND ((state = 'HELD' AND expiredAt IS NULL)
          OR (state = 'EXPIRED' AND expiredAt IS NOT NULL AND expiredAt >= expiresAt))
    ),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;

-- AddForeignKey
ALTER TABLE `BookingHold` ADD CONSTRAINT `BookingHold_subjectId_requestKey_fkey` FOREIGN KEY (`subjectId`, `requestKey`) REFERENCES `BookingHoldRequest`(`subjectId`, `key`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `BookingHold` ADD CONSTRAINT `BookingHold_poolId_fkey` FOREIGN KEY (`poolId`) REFERENCES `BookingInventoryPool`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

