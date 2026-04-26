-- AlterTable
ALTER TABLE "links" ADD COLUMN     "alert_threshold" INTEGER DEFAULT 100,
ADD COLUMN     "last_alert_sent" TIMESTAMP(3);
