CREATE TABLE "catalogue_ingredients" (
	"slug" text PRIMARY KEY NOT NULL,
	"category_slug" text NOT NULL,
	"name_en" text NOT NULL,
	"name_de" text NOT NULL,
	"name_fr" text NOT NULL,
	"name_it" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"slug" text PRIMARY KEY NOT NULL,
	"name_en" text NOT NULL,
	"name_de" text NOT NULL,
	"name_fr" text NOT NULL,
	"name_it" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"share_token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenges_share_token_base32" CHECK ("challenges"."share_token" ~ '^[A-Za-z2-7]{26,}$')
);
--> statement-breakpoint
CREATE TABLE "course_ingredients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"catalogue_slug" text,
	"name" text,
	CONSTRAINT "course_ingredients_one_source" CHECK (num_nonnulls("course_ingredients"."catalogue_slug", "course_ingredients"."name") = 1),
	CONSTRAINT "course_ingredients_position_range" CHECK ("course_ingredients"."position" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"illustration_id" text NOT NULL,
	CONSTRAINT "courses_position_range" CHECK ("courses"."position" between 1 and 10)
);
--> statement-breakpoint
CREATE TABLE "rate_limit_windows" (
	"ip_hash" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"hits" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "rate_limit_windows_ip_hash_window_start_pk" PRIMARY KEY("ip_hash","window_start"),
	CONSTRAINT "rate_limit_windows_ip_hash_sha256_hex" CHECK ("rate_limit_windows"."ip_hash" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "catalogue_ingredients" ADD CONSTRAINT "catalogue_ingredients_category_slug_categories_slug_fk" FOREIGN KEY ("category_slug") REFERENCES "public"."categories"("slug") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_ingredients" ADD CONSTRAINT "course_ingredients_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_ingredients" ADD CONSTRAINT "course_ingredients_catalogue_slug_catalogue_ingredients_slug_fk" FOREIGN KEY ("catalogue_slug") REFERENCES "public"."catalogue_ingredients"("slug") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses" ADD CONSTRAINT "courses_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "challenges_share_token_key" ON "challenges" USING btree ("share_token");--> statement-breakpoint
CREATE UNIQUE INDEX "course_ingredients_course_position_key" ON "course_ingredients" USING btree ("course_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "courses_challenge_position_key" ON "courses" USING btree ("challenge_id","position");--> statement-breakpoint
-- The two row-count limits (TASK-19 AC #3), hand-appended because no
-- column constraint can count other rows. Each limit is carried twice:
-- the trigger names the violation for the creator flow to map, while
-- the unique position index plus the position range check declared
-- above the triggers are what holds the limit under concurrent writes,
-- since racing inserts cannot share a position and no position outside
-- the range exists. Rejections raise as check_violation; the messages a
-- creator sees belong to the creator-flow ticket, which maps these.
CREATE FUNCTION assert_challenge_course_limit() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
	-- A challenge has 1 to 10 courses (doc-3): reject the 11th.
	IF (SELECT count(*) FROM courses WHERE challenge_id = NEW.challenge_id) >= 10 THEN
		RAISE EXCEPTION 'a challenge has at most 10 courses'
			USING ERRCODE = 'check_violation';
	END IF;
	RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER courses_course_limit
	BEFORE INSERT ON courses
	FOR EACH ROW EXECUTE FUNCTION assert_challenge_course_limit();--> statement-breakpoint
CREATE FUNCTION assert_course_ingredient_limit() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
	-- A course has 1 to 5 ingredients (doc-3): reject the 6th.
	IF (SELECT count(*) FROM course_ingredients WHERE course_id = NEW.course_id) >= 5 THEN
		RAISE EXCEPTION 'a course has at most 5 ingredients'
			USING ERRCODE = 'check_violation';
	END IF;
	RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER course_ingredients_ingredient_limit
	BEFORE INSERT ON course_ingredients
	FOR EACH ROW EXECUTE FUNCTION assert_course_ingredient_limit();