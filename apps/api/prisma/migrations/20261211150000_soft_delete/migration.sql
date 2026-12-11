-- Soft delete on aggregate roots a person can remove while other rows still
-- reference them. Partial unique indexes are SQL because Prisma 6 cannot
-- declare WHERE deleted_at IS NULL. Do not drop these indexes in a later
-- migration just because `prisma migrate diff` does not see them in schema.prisma.

-- users (updated_at already exists)
ALTER TABLE "users" ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

DROP INDEX "users_email_key";

CREATE UNIQUE INDEX "users_email_active_uidx" ON "users" ("email") WHERE "deleted_at" IS NULL;

CREATE INDEX "users_deleted_at_idx" ON "users" ("deleted_at");

ALTER TABLE "users" ADD CONSTRAINT "users_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "users" ADD CONSTRAINT "users_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- organizations
ALTER TABLE "organizations" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "organizations" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "organizations_deleted_at_idx" ON "organizations" ("deleted_at");

ALTER TABLE "organizations" ADD CONSTRAINT "organizations_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "organizations" ADD CONSTRAINT "organizations_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- questions (updated_at already exists)
ALTER TABLE "questions" ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

CREATE INDEX "questions_deleted_at_idx" ON "questions" ("deleted_at");

ALTER TABLE "questions" ADD CONSTRAINT "questions_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "questions" ADD CONSTRAINT "questions_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- stimuli
ALTER TABLE "stimuli" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "stimuli" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "stimuli_deleted_at_idx" ON "stimuli" ("deleted_at");

ALTER TABLE "stimuli" ADD CONSTRAINT "stimuli_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "stimuli" ADD CONSTRAINT "stimuli_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- exam_frames
ALTER TABLE "exam_frames" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "exam_frames" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "exam_frames_deleted_at_idx" ON "exam_frames" ("deleted_at");

ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- blueprints
ALTER TABLE "blueprints" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "blueprints" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "blueprints_deleted_at_idx" ON "blueprints" ("deleted_at");

ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- exams
ALTER TABLE "exams" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "exams" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "exams_deleted_at_idx" ON "exams" ("deleted_at");

ALTER TABLE "exams" ADD CONSTRAINT "exams_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "exams" ADD CONSTRAINT "exams_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- classrooms
ALTER TABLE "classrooms" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "classrooms" ALTER COLUMN "updated_at" DROP DEFAULT;

DROP INDEX "classrooms_join_code_key";

CREATE UNIQUE INDEX "classrooms_join_code_active_uidx" ON "classrooms" ("join_code") WHERE "deleted_at" IS NULL;

CREATE INDEX "classrooms_deleted_at_idx" ON "classrooms" ("deleted_at");

ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- exam_campaigns
ALTER TABLE "exam_campaigns" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "exam_campaigns" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "exam_campaigns_deleted_at_idx" ON "exam_campaigns" ("deleted_at");

ALTER TABLE "exam_campaigns" ADD CONSTRAINT "exam_campaigns_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "exam_campaigns" ADD CONSTRAINT "exam_campaigns_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- exam_deliveries
ALTER TABLE "exam_deliveries" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "exam_deliveries" ALTER COLUMN "updated_at" DROP DEFAULT;

DROP INDEX "exam_deliveries_share_code_key";

CREATE UNIQUE INDEX "exam_deliveries_share_code_active_uidx" ON "exam_deliveries" ("share_code") WHERE "deleted_at" IS NULL;

CREATE INDEX "exam_deliveries_deleted_at_idx" ON "exam_deliveries" ("deleted_at");

ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- file_objects (bucket, object_key stays a full unique)
ALTER TABLE "file_objects" ADD COLUMN "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updated_by" UUID,
ADD COLUMN "deleted_at" TIMESTAMPTZ(6),
ADD COLUMN "deleted_by" UUID;

ALTER TABLE "file_objects" ALTER COLUMN "updated_at" DROP DEFAULT;

CREATE INDEX "file_objects_deleted_at_idx" ON "file_objects" ("deleted_at");

ALTER TABLE "file_objects" ADD CONSTRAINT "file_objects_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "file_objects" ADD CONSTRAINT "file_objects_deleted_by_fkey" FOREIGN KEY ("deleted_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
