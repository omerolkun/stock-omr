-- Preserve users created before surnames were collected.
UPDATE `User` SET `surname` = '' WHERE `surname` IS NULL;

ALTER TABLE `User` MODIFY `surname` VARCHAR(191) NOT NULL;
