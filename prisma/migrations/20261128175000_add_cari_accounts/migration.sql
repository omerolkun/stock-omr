-- CreateTable
CREATE TABLE `Cari` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(191) NOT NULL,
    `type` ENUM('CLIENT', 'SUPPLIER') NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `taxId` VARCHAR(11) NULL,
    `taxOffice` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `district` VARCHAR(191) NULL,
    `currency` CHAR(3) NOT NULL DEFAULT 'TRY',
    `riskLimit` DECIMAL(19, 4) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `salesPersonId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Cari_code_key`(`code`),
    INDEX `Cari_type_name_idx`(`type`, `name`),
    INDEX `Cari_salesPersonId_idx`(`salesPersonId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Cari` ADD CONSTRAINT `Cari_salesPersonId_fkey` FOREIGN KEY (`salesPersonId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
