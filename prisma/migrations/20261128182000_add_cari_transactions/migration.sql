-- CreateTable
CREATE TABLE `CariTransaction` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `cariCode` VARCHAR(191) NOT NULL,
    `transactionType` ENUM('PAYMENT', 'OPENING_BALANCE', 'INVOICE', 'CREDIT_NOTE', 'ADJUSTMENT') NOT NULL,
    `currency` CHAR(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `salesPersonId` INTEGER NULL,

    INDEX `CariTransaction_cariCode_createdAt_idx`(`cariCode`, `createdAt`),
    INDEX `CariTransaction_salesPersonId_idx`(`salesPersonId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CariTransaction` ADD CONSTRAINT `CariTransaction_cariCode_fkey` FOREIGN KEY (`cariCode`) REFERENCES `Cari`(`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CariTransaction` ADD CONSTRAINT `CariTransaction_salesPersonId_fkey` FOREIGN KEY (`salesPersonId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
