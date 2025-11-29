-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Employee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "pin" TEXT,
    "address" TEXT,
    "role" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "birthDate" TEXT,
    "joinDate" TEXT,
    "deviceId" TEXT,
    "lastLogin" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Employee" ("address", "area", "avatarUrl", "birthDate", "createdAt", "department", "email", "id", "joinDate", "name", "phone", "pin", "role", "updatedAt") SELECT "address", "area", "avatarUrl", "birthDate", "createdAt", "department", "email", "id", "joinDate", "name", "phone", "pin", "role", "updatedAt" FROM "Employee";
DROP TABLE "Employee";
ALTER TABLE "new_Employee" RENAME TO "Employee";
CREATE UNIQUE INDEX "Employee_email_key" ON "Employee"("email");
CREATE UNIQUE INDEX "Employee_phone_key" ON "Employee"("phone");
CREATE INDEX "Employee_phone_idx" ON "Employee"("phone");
CREATE INDEX "Employee_email_idx" ON "Employee"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
