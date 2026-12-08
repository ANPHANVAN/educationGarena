-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "user_status" AS ENUM ('active', 'disabled');

-- CreateEnum
CREATE TYPE "question_status" AS ENUM ('draft', 'in_review', 'approved', 'rejected', 'archived');

-- CreateEnum
CREATE TYPE "bundle_policy" AS ENUM ('atomic', 'shared');

-- CreateEnum
CREATE TYPE "answer_type" AS ENUM ('number', 'string', 'expression');

-- CreateEnum
CREATE TYPE "scoring_mode" AS ENUM ('per_item', 'tf_pct');

-- CreateEnum
CREATE TYPE "granularity" AS ENUM ('COARSE', 'FINE');

-- CreateEnum
CREATE TYPE "blueprint_status" AS ENUM ('draft', 'ready');

-- CreateEnum
CREATE TYPE "exam_source" AS ENUM ('generated', 'picked');

-- CreateEnum
CREATE TYPE "exam_version_status" AS ENUM ('draft', 'locked');

-- CreateEnum
CREATE TYPE "exam_spec_status" AS ENUM ('draft', 'locked');

-- CreateEnum
CREATE TYPE "delivery_mode" AS ENUM ('exam', 'practice');

-- CreateEnum
CREATE TYPE "show_solution_policy" AS ENUM ('after_submit', 'never', 'entitlement');

-- CreateEnum
CREATE TYPE "enrollment_role" AS ENUM ('student', 'teacher');

-- CreateEnum
CREATE TYPE "enrollment_status" AS ENUM ('active', 'left');

-- CreateEnum
CREATE TYPE "attempt_status" AS ENUM ('in_progress', 'submitted', 'auto_submitted');

-- CreateEnum
CREATE TYPE "entitlement_status" AS ENUM ('active', 'expired', 'revoked');

-- CreateEnum
CREATE TYPE "import_job_status" AS ENUM ('pending', 'done', 'failed');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "display_name" TEXT NOT NULL,
    "status" "user_status" NOT NULL DEFAULT 'active',
    "organization_id" UUID,
    "email_verified_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_identities" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_subject" TEXT NOT NULL,

    CONSTRAINT "user_identities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_consents" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "document_code" TEXT NOT NULL,
    "document_version" TEXT NOT NULL,
    "accepted_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_consents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_secrets" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "ciphertext" TEXT NOT NULL,
    "last4" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "user_secrets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "user_permissions" (
    "user_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "user_permissions_pkey" PRIMARY KEY ("user_id","permission_id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_settings" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL,
    "actor_user_id" UUID,
    "action_code" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "request_id" TEXT,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscription_plans" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "feature_flags" JSONB NOT NULL,

    CONSTRAINT "subscription_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entitlements" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "organization_id" UUID,
    "plan_id" UUID NOT NULL,
    "status" "entitlement_status" NOT NULL DEFAULT 'active',
    "valid_from" TIMESTAMPTZ(6) NOT NULL,
    "valid_until" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entitlements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topics" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "parent_id" UUID,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "depth" INTEGER NOT NULL,
    "curriculum_code" TEXT NOT NULL DEFAULT 'GDPT2018',
    "elective" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grade_levels" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,

    CONSTRAINT "grade_levels_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "cognitive_levels" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,

    CONSTRAINT "cognitive_levels_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "item_formats" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "item_formats_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "ownership_layers" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ownership_layers_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "competencies" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "competencies_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "file_objects" (
    "id" UUID NOT NULL,
    "bucket" TEXT NOT NULL,
    "object_key" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "checksum" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "file_objects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "file_attachments" (
    "id" UUID NOT NULL,
    "file_id" UUID NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "file_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stimuli" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "bundle_policy" "bundle_policy" NOT NULL,
    "created_by" UUID NOT NULL,
    "organization_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stimuli_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "primary_topic_id" UUID NOT NULL,
    "item_format" TEXT NOT NULL,
    "cognitive_level" TEXT NOT NULL,
    "ownership_layer" TEXT NOT NULL,
    "competency_code" TEXT,
    "status" "question_status" NOT NULL DEFAULT 'draft',
    "practice_eligible" BOOLEAN NOT NULL DEFAULT false,
    "stimulus_id" UUID,
    "created_by" UUID NOT NULL,
    "organization_id" UUID,
    "stem" TEXT NOT NULL,
    "solution" TEXT,
    "yccd" TEXT,
    "language" TEXT NOT NULL DEFAULT 'vi',
    "answer_type" "answer_type",
    "estimated_time_sec" INTEGER,
    "difficulty_manual" INTEGER,
    "stem_normalized" TEXT,
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "review_note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_grades" (
    "question_id" UUID NOT NULL,
    "grade_code" TEXT NOT NULL,

    CONSTRAINT "question_grades_pkey" PRIMARY KEY ("question_id","grade_code")
);

-- CreateTable
CREATE TABLE "question_topics" (
    "question_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "question_topics_pkey" PRIMARY KEY ("question_id","topic_id")
);

-- CreateTable
CREATE TABLE "question_items" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "stem_idea" TEXT,
    "correct_tf" BOOLEAN,
    "explanation" TEXT,

    CONSTRAINT "question_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "choices" (
    "id" UUID NOT NULL,
    "question_item_id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_correct" BOOLEAN NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "choices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "accepted_answers" (
    "id" UUID NOT NULL,
    "question_item_id" UUID NOT NULL,
    "value_normalized" TEXT NOT NULL,
    "aliases" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "accepted_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_jobs" (
    "id" UUID NOT NULL,
    "created_by" UUID NOT NULL,
    "status" "import_job_status" NOT NULL DEFAULT 'pending',
    "source_file_id" UUID,
    "result" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_frames" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "subject_id" UUID,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "origin_template_id" UUID,
    "created_by" UUID,
    "organization_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_frames_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_frame_sections" (
    "id" UUID NOT NULL,
    "frame_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "item_format" TEXT NOT NULL,
    "scoring_mode" "scoring_mode" NOT NULL,
    "total_score" DECIMAL(8,2) NOT NULL,
    "item_count" INTEGER NOT NULL,
    "tf_pct" JSONB,
    "allow_reorder" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "exam_frame_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blueprint_templates" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "default_frame_id" UUID NOT NULL,
    "subject_id" UUID,

    CONSTRAINT "blueprint_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blueprints" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "template_id" UUID,
    "frame_id" UUID NOT NULL,
    "granularity" "granularity" NOT NULL,
    "status" "blueprint_status" NOT NULL DEFAULT 'draft',
    "created_by" UUID NOT NULL,
    "organization_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blueprints_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blueprint_cells" (
    "id" UUID NOT NULL,
    "blueprint_id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "topic_id" UUID NOT NULL,
    "cognitive_level" TEXT NOT NULL,
    "item_format" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "extra_filters" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "blueprint_cells_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exams" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "duration_sec" INTEGER NOT NULL,
    "source" "exam_source" NOT NULL,
    "ownership_layer" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "organization_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_versions" (
    "id" UUID NOT NULL,
    "exam_id" UUID NOT NULL,
    "blueprint_id" UUID,
    "status" "exam_version_status" NOT NULL DEFAULT 'draft',
    "shuffle_items" BOOLEAN NOT NULL DEFAULT false,
    "shuffle_choices" BOOLEAN NOT NULL DEFAULT false,
    "locked_at" TIMESTAMPTZ(6),
    "locked_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_version_sections" (
    "id" UUID NOT NULL,
    "exam_version_id" UUID NOT NULL,
    "frame_section_id" UUID,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "item_format" TEXT NOT NULL,
    "scoring_mode" "scoring_mode" NOT NULL,
    "total_score" DECIMAL(8,2) NOT NULL,
    "item_count" INTEGER NOT NULL,
    "tf_pct" JSONB,
    "allow_reorder" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "exam_version_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_version_items" (
    "id" UUID NOT NULL,
    "exam_version_id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "blueprint_cell_id" UUID,
    "position" INTEGER NOT NULL,
    "score_max" DECIMAL(8,4) NOT NULL,
    "content_snapshot" JSONB,
    "stimulus_id" UUID,

    CONSTRAINT "exam_version_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_specs" (
    "id" UUID NOT NULL,
    "exam_version_id" UUID NOT NULL,
    "status" "exam_spec_status" NOT NULL DEFAULT 'draft',

    CONSTRAINT "exam_specs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_spec_rows" (
    "id" UUID NOT NULL,
    "exam_spec_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "section_position" INTEGER NOT NULL,
    "yccd" TEXT NOT NULL,
    "topic_label" TEXT NOT NULL,
    "cognitive_level" TEXT NOT NULL,
    "item_format" TEXT NOT NULL,
    "question_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "score_max" DECIMAL(8,4) NOT NULL,

    CONSTRAINT "exam_spec_rows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classrooms" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "organization_id" UUID,
    "created_by" UUID NOT NULL,
    "join_code" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "classrooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enrollments" (
    "id" UUID NOT NULL,
    "classroom_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role" "enrollment_role" NOT NULL DEFAULT 'student',
    "status" "enrollment_status" NOT NULL DEFAULT 'active',

    CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_campaigns" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "organization_id" UUID,
    "classroom_id" UUID,
    "opens_at" TIMESTAMPTZ(6),
    "closes_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exam_deliveries" (
    "id" UUID NOT NULL,
    "exam_version_id" UUID NOT NULL,
    "campaign_id" UUID,
    "classroom_id" UUID,
    "share_code" TEXT NOT NULL,
    "mode" "delivery_mode" NOT NULL,
    "opens_at" TIMESTAMPTZ(6),
    "closes_at" TIMESTAMPTZ(6),
    "max_attempts" INTEGER NOT NULL DEFAULT 1,
    "show_solution" "show_solution_policy" NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attempts" (
    "id" UUID NOT NULL,
    "delivery_id" UUID NOT NULL,
    "exam_version_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "mode" "delivery_mode" NOT NULL,
    "status" "attempt_status" NOT NULL DEFAULT 'in_progress',
    "started_at" TIMESTAMPTZ(6) NOT NULL,
    "submitted_at" TIMESTAMPTZ(6),
    "deadline_at" TIMESTAMPTZ(6) NOT NULL,
    "total_score" DECIMAL(8,4),
    "presentation" JSONB NOT NULL,
    "meta" JSONB NOT NULL DEFAULT '{}',
    "active_slot" TEXT,

    CONSTRAINT "attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attempt_answers" (
    "id" UUID NOT NULL,
    "attempt_id" UUID NOT NULL,
    "exam_version_item_id" UUID NOT NULL,
    "payload" JSONB NOT NULL,
    "is_correct" BOOLEAN,
    "score" DECIMAL(8,4),

    CONSTRAINT "attempt_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attempt_scores" (
    "id" UUID NOT NULL,
    "attempt_id" UUID NOT NULL,
    "exam_version_section_id" UUID NOT NULL,
    "score" DECIMAL(8,4) NOT NULL,
    "detail" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "attempt_scores_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_organization_id_idx" ON "users"("organization_id");

-- CreateIndex
CREATE INDEX "user_identities_user_id_idx" ON "user_identities"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_identities_provider_provider_subject_key" ON "user_identities"("provider", "provider_subject");

-- CreateIndex
CREATE UNIQUE INDEX "user_consents_user_id_document_code_document_version_key" ON "user_consents"("user_id", "document_code", "document_version");

-- CreateIndex
CREATE UNIQUE INDEX "user_secrets_user_id_purpose_key" ON "user_secrets"("user_id", "purpose");

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

-- CreateIndex
CREATE INDEX "audit_logs_actor_user_id_occurred_at_idx" ON "audit_logs"("actor_user_id", "occurred_at");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_occurred_at_idx" ON "audit_logs"("entity_type", "entity_id", "occurred_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_code_occurred_at_idx" ON "audit_logs"("action_code", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_plans_code_key" ON "subscription_plans"("code");

-- CreateIndex
CREATE INDEX "entitlements_user_id_idx" ON "entitlements"("user_id");

-- CreateIndex
CREATE INDEX "entitlements_organization_id_idx" ON "entitlements"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "subjects_code_key" ON "subjects"("code");

-- CreateIndex
CREATE INDEX "topics_subject_id_depth_idx" ON "topics"("subject_id", "depth");

-- CreateIndex
CREATE UNIQUE INDEX "topics_subject_id_code_key" ON "topics"("subject_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "file_objects_bucket_object_key_key" ON "file_objects"("bucket", "object_key");

-- CreateIndex
CREATE INDEX "file_attachments_entity_type_entity_id_idx" ON "file_attachments"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "stimuli_subject_id_idx" ON "stimuli"("subject_id");

-- CreateIndex
CREATE INDEX "questions_inventory_idx" ON "questions"("subject_id", "item_format", "cognitive_level", "status", "ownership_layer");

-- CreateIndex
CREATE INDEX "questions_stimulus_id_idx" ON "questions"("stimulus_id");

-- CreateIndex
CREATE INDEX "questions_created_by_idx" ON "questions"("created_by");

-- CreateIndex
CREATE INDEX "question_topics_topic_id_idx" ON "question_topics"("topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "question_items_question_id_position_key" ON "question_items"("question_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "choices_question_item_id_label_key" ON "choices"("question_item_id", "label");

-- CreateIndex
CREATE INDEX "accepted_answers_question_item_id_idx" ON "accepted_answers"("question_item_id");

-- CreateIndex
CREATE INDEX "import_jobs_created_by_created_at_idx" ON "import_jobs"("created_by", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "exam_frame_sections_frame_id_position_key" ON "exam_frame_sections"("frame_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "blueprint_templates_code_key" ON "blueprint_templates"("code");

-- CreateIndex
CREATE INDEX "blueprints_created_by_idx" ON "blueprints"("created_by");

-- CreateIndex
CREATE INDEX "blueprint_cells_blueprint_id_idx" ON "blueprint_cells"("blueprint_id");

-- CreateIndex
CREATE INDEX "exams_created_by_idx" ON "exams"("created_by");

-- CreateIndex
CREATE INDEX "exam_versions_exam_id_idx" ON "exam_versions"("exam_id");

-- CreateIndex
CREATE UNIQUE INDEX "exam_version_sections_exam_version_id_position_key" ON "exam_version_sections"("exam_version_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "exam_version_items_exam_version_id_question_id_key" ON "exam_version_items"("exam_version_id", "question_id");

-- CreateIndex
CREATE UNIQUE INDEX "exam_version_items_exam_version_id_position_key" ON "exam_version_items"("exam_version_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "exam_specs_exam_version_id_key" ON "exam_specs"("exam_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "exam_spec_rows_exam_spec_id_position_key" ON "exam_spec_rows"("exam_spec_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "classrooms_join_code_key" ON "classrooms"("join_code");

-- CreateIndex
CREATE INDEX "classrooms_created_by_idx" ON "classrooms"("created_by");

-- CreateIndex
CREATE UNIQUE INDEX "enrollments_classroom_id_user_id_key" ON "enrollments"("classroom_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "exam_deliveries_share_code_key" ON "exam_deliveries"("share_code");

-- CreateIndex
CREATE INDEX "exam_deliveries_exam_version_id_idx" ON "exam_deliveries"("exam_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "attempts_active_slot_key" ON "attempts"("active_slot");

-- CreateIndex
CREATE INDEX "attempts_user_id_delivery_id_idx" ON "attempts"("user_id", "delivery_id");

-- CreateIndex
CREATE UNIQUE INDEX "attempt_answers_attempt_id_exam_version_item_id_key" ON "attempt_answers"("attempt_id", "exam_version_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "attempt_scores_attempt_id_exam_version_section_id_key" ON "attempt_scores"("attempt_id", "exam_version_section_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_identities" ADD CONSTRAINT "user_identities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_consents" ADD CONSTRAINT "user_consents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_secrets" ADD CONSTRAINT "user_secrets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entitlements" ADD CONSTRAINT "entitlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entitlements" ADD CONSTRAINT "entitlements_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entitlements" ADD CONSTRAINT "entitlements_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_attachments" ADD CONSTRAINT "file_attachments_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "file_objects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stimuli" ADD CONSTRAINT "stimuli_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stimuli" ADD CONSTRAINT "stimuli_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stimuli" ADD CONSTRAINT "stimuli_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_primary_topic_id_fkey" FOREIGN KEY ("primary_topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_item_format_fkey" FOREIGN KEY ("item_format") REFERENCES "item_formats"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_cognitive_level_fkey" FOREIGN KEY ("cognitive_level") REFERENCES "cognitive_levels"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_ownership_layer_fkey" FOREIGN KEY ("ownership_layer") REFERENCES "ownership_layers"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_competency_code_fkey" FOREIGN KEY ("competency_code") REFERENCES "competencies"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_stimulus_id_fkey" FOREIGN KEY ("stimulus_id") REFERENCES "stimuli"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_grades" ADD CONSTRAINT "question_grades_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_grades" ADD CONSTRAINT "question_grades_grade_code_fkey" FOREIGN KEY ("grade_code") REFERENCES "grade_levels"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_topics" ADD CONSTRAINT "question_topics_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_topics" ADD CONSTRAINT "question_topics_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "question_items" ADD CONSTRAINT "question_items_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "choices" ADD CONSTRAINT "choices_question_item_id_fkey" FOREIGN KEY ("question_item_id") REFERENCES "question_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accepted_answers" ADD CONSTRAINT "accepted_answers_question_item_id_fkey" FOREIGN KEY ("question_item_id") REFERENCES "question_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_source_file_id_fkey" FOREIGN KEY ("source_file_id") REFERENCES "file_objects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_origin_template_id_fkey" FOREIGN KEY ("origin_template_id") REFERENCES "blueprint_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frames" ADD CONSTRAINT "exam_frames_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frame_sections" ADD CONSTRAINT "exam_frame_sections_frame_id_fkey" FOREIGN KEY ("frame_id") REFERENCES "exam_frames"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_frame_sections" ADD CONSTRAINT "exam_frame_sections_item_format_fkey" FOREIGN KEY ("item_format") REFERENCES "item_formats"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_templates" ADD CONSTRAINT "blueprint_templates_default_frame_id_fkey" FOREIGN KEY ("default_frame_id") REFERENCES "exam_frames"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_templates" ADD CONSTRAINT "blueprint_templates_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "blueprint_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_frame_id_fkey" FOREIGN KEY ("frame_id") REFERENCES "exam_frames"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprints" ADD CONSTRAINT "blueprints_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_blueprint_id_fkey" FOREIGN KEY ("blueprint_id") REFERENCES "blueprints"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "exam_frame_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_cognitive_level_fkey" FOREIGN KEY ("cognitive_level") REFERENCES "cognitive_levels"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blueprint_cells" ADD CONSTRAINT "blueprint_cells_item_format_fkey" FOREIGN KEY ("item_format") REFERENCES "item_formats"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exams" ADD CONSTRAINT "exams_ownership_layer_fkey" FOREIGN KEY ("ownership_layer") REFERENCES "ownership_layers"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exams" ADD CONSTRAINT "exams_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exams" ADD CONSTRAINT "exams_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_versions" ADD CONSTRAINT "exam_versions_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_versions" ADD CONSTRAINT "exam_versions_blueprint_id_fkey" FOREIGN KEY ("blueprint_id") REFERENCES "blueprints"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_versions" ADD CONSTRAINT "exam_versions_locked_by_fkey" FOREIGN KEY ("locked_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_sections" ADD CONSTRAINT "exam_version_sections_exam_version_id_fkey" FOREIGN KEY ("exam_version_id") REFERENCES "exam_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_sections" ADD CONSTRAINT "exam_version_sections_frame_section_id_fkey" FOREIGN KEY ("frame_section_id") REFERENCES "exam_frame_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_sections" ADD CONSTRAINT "exam_version_sections_item_format_fkey" FOREIGN KEY ("item_format") REFERENCES "item_formats"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_items" ADD CONSTRAINT "exam_version_items_exam_version_id_fkey" FOREIGN KEY ("exam_version_id") REFERENCES "exam_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_items" ADD CONSTRAINT "exam_version_items_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "exam_version_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_items" ADD CONSTRAINT "exam_version_items_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_version_items" ADD CONSTRAINT "exam_version_items_blueprint_cell_id_fkey" FOREIGN KEY ("blueprint_cell_id") REFERENCES "blueprint_cells"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_specs" ADD CONSTRAINT "exam_specs_exam_version_id_fkey" FOREIGN KEY ("exam_version_id") REFERENCES "exam_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_spec_rows" ADD CONSTRAINT "exam_spec_rows_exam_spec_id_fkey" FOREIGN KEY ("exam_spec_id") REFERENCES "exam_specs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_spec_rows" ADD CONSTRAINT "exam_spec_rows_cognitive_level_fkey" FOREIGN KEY ("cognitive_level") REFERENCES "cognitive_levels"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_spec_rows" ADD CONSTRAINT "exam_spec_rows_item_format_fkey" FOREIGN KEY ("item_format") REFERENCES "item_formats"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_spec_rows" ADD CONSTRAINT "exam_spec_rows_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_spec_rows" ADD CONSTRAINT "exam_spec_rows_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "classrooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_campaigns" ADD CONSTRAINT "exam_campaigns_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_campaigns" ADD CONSTRAINT "exam_campaigns_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_campaigns" ADD CONSTRAINT "exam_campaigns_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "classrooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_exam_version_id_fkey" FOREIGN KEY ("exam_version_id") REFERENCES "exam_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "exam_campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_classroom_id_fkey" FOREIGN KEY ("classroom_id") REFERENCES "classrooms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exam_deliveries" ADD CONSTRAINT "exam_deliveries_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_delivery_id_fkey" FOREIGN KEY ("delivery_id") REFERENCES "exam_deliveries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_exam_version_id_fkey" FOREIGN KEY ("exam_version_id") REFERENCES "exam_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_exam_version_item_id_fkey" FOREIGN KEY ("exam_version_item_id") REFERENCES "exam_version_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_scores" ADD CONSTRAINT "attempt_scores_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attempt_scores" ADD CONSTRAINT "attempt_scores_exam_version_section_id_fkey" FOREIGN KEY ("exam_version_section_id") REFERENCES "exam_version_sections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

