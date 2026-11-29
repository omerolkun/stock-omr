-- AlterTable
ALTER TABLE `Product` ADD COLUMN `type` VARCHAR(191) NOT NULL,
    MODIFY `bagVolume` DECIMAL(10, 3) NULL;
