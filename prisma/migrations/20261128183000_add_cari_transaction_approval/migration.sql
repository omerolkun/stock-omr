-- AlterTable
ALTER TABLE `CariTransaction` ADD COLUMN `amount` DECIMAL(19, 4) NOT NULL,
    ADD COLUMN `approvalStatus` ENUM('NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'NOT_REQUIRED',
    ADD COLUMN `decidedAt` DATETIME(3) NULL,
    ADD COLUMN `decidedById` INTEGER NULL,
    ADD COLUMN `direction` ENUM('DEBIT', 'CREDIT') NOT NULL,
    ADD CONSTRAINT `CariTransaction_positive_amount` CHECK (`amount` > 0),
    ADD CONSTRAINT `CariTransaction_decidedById_fkey` FOREIGN KEY (`decidedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
