-- CreateTable
CREATE TABLE `WarehouseStockReceipt` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `warehouseId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,
    `count` INTEGER NOT NULL,
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `recordedById` INTEGER NOT NULL,

    CONSTRAINT `WarehouseStockReceipt_positive_count` CHECK (`count` > 0),
    INDEX `WarehouseStockReceipt_warehouseId_productId_recordedAt_idx`(`warehouseId`, `productId`, `recordedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `WarehouseStockReceipt` ADD CONSTRAINT `WarehouseStockReceipt_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `Warehouse`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WarehouseStockReceipt` ADD CONSTRAINT `WarehouseStockReceipt_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WarehouseStockReceipt` ADD CONSTRAINT `WarehouseStockReceipt_recordedById_fkey` FOREIGN KEY (`recordedById`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Set up the initial warehouse choices for an empty installation.
INSERT INTO `Warehouse` (`name`)
SELECT initialWarehouses.`name`
FROM (SELECT 'Depo 1' AS `name` UNION ALL SELECT 'Depo 2') AS initialWarehouses
WHERE NOT EXISTS (SELECT 1 FROM `Warehouse`);
