-- Reject the migration if any account still needs explicit provisioning.
SET SESSION sql_mode = CONCAT_WS(',', NULLIF(@@SESSION.sql_mode, ''), 'STRICT_ALL_TABLES');

ALTER TABLE `User`
    MODIFY `role` ENUM('OWNER', 'ACCOUNTANT', 'WAREHOUSE', 'SALESPERSON') NOT NULL,
    MODIFY `passwordHash` VARCHAR(191) NOT NULL;
