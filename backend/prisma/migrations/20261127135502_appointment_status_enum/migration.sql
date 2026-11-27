
-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM (
    'PENDING',
    'CONFIRMED',
    'CANCELLED',
    'COMPLETED'
);

-- Step 1: Remove the old default value
ALTER TABLE "Appointment"
ALTER COLUMN "status" DROP DEFAULT;

-- Step 2: Convert TEXT to AppointmentStatus enum
-- while preserving existing values
ALTER TABLE "Appointment"
ALTER COLUMN "status"
TYPE "AppointmentStatus"
USING ("status"::text::"AppointmentStatus");

-- Step 3: Set the new enum default
ALTER TABLE "Appointment"
ALTER COLUMN "status"
SET DEFAULT 'PENDING'::"AppointmentStatus";
