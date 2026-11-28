-- AlterTable
ALTER TABLE `SignupRequest` ADD COLUMN `Status` TINYINT NOT NULL DEFAULT 0,
    MODIFY `passwordHash` VARCHAR(191) NULL;
