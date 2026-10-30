-- QalaFix database schema (SQLite).
-- Runs on every start. All statements are idempotent (if not exists).
-- Foreign keys and unique indexes are declared here, because Hibernate cannot
-- add them to SQLite with ALTER TABLE.

create table if not exists users (
    id integer primary key,
    created_at timestamp not null,
    email varchar(255) not null unique,
    full_name varchar(255),
    password_hash varchar(255) not null,
    role varchar(255) not null check (role in ('RESIDENT', 'ADMIN'))
);

create table if not exists categories (
    id integer primary key,
    is_active boolean not null,
    name varchar(255) not null unique
);

create table if not exists reports (
    id integer primary key,
    created_at timestamp not null,
    description varchar(2000) not null,
    latitude float not null,
    longitude float not null,
    photo_file varchar(255),
    status varchar(255) not null
        check (status in ('NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')),
    title varchar(200) not null,
    updated_at timestamp not null,
    author_id bigint not null references users (id),
    category_id bigint not null references categories (id)
);

create table if not exists votes (
    id integer primary key,
    created_at timestamp not null,
    report_id bigint not null references reports (id),
    user_id bigint not null references users (id)
);

create unique index if not exists ux_votes_report_user on votes (report_id, user_id);

create table if not exists comments (
    id integer primary key,
    created_at timestamp not null,
    is_internal boolean not null,
    text varchar(2000) not null,
    author_id bigint not null references users (id),
    report_id bigint not null references reports (id)
);