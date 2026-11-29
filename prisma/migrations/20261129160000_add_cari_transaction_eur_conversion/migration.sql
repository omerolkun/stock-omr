-- AlterTable
ALTER TABLE `CariTransaction` ADD COLUMN `amountTry` DECIMAL(24, 2) NULL,
    ADD COLUMN `exchangeRate` DECIMAL(14, 8) NULL,
    ADD COLUMN `exchangeRateDate` DATE NULL;
