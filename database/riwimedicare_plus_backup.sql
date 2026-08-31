--
-- PostgreSQL database dump
--

\restrict lg35Br6K01ZnQtITbN83hwo5pX7dOLA3Zdj8tzKlG24AkxznWDpOQc60XPZKfMS

-- Dumped from database version 15.19
-- Dumped by pg_dump version 15.19

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.supply_requests DROP CONSTRAINT IF EXISTS supply_requests_warehouse_id_fkey;
ALTER TABLE IF EXISTS ONLY public.supply_requests DROP CONSTRAINT IF EXISTS supply_requests_requested_by_id_fkey;
ALTER TABLE IF EXISTS ONLY public.supply_requests DROP CONSTRAINT IF EXISTS supply_requests_medication_id_fkey;
ALTER TABLE IF EXISTS ONLY public.supply_requests DROP CONSTRAINT IF EXISTS supply_requests_clinic_id_fkey;
ALTER TABLE IF EXISTS ONLY public.inventories DROP CONSTRAINT IF EXISTS inventories_warehouse_id_fkey;
ALTER TABLE IF EXISTS ONLY public.inventories DROP CONSTRAINT IF EXISTS inventories_medication_id_fkey;
DROP INDEX IF EXISTS public.warehouses_is_active;
DROP INDEX IF EXISTS public.users_role;
DROP INDEX IF EXISTS public.users_is_active;
DROP INDEX IF EXISTS public.supply_requests_warehouse_id;
DROP INDEX IF EXISTS public.supply_requests_status;
DROP INDEX IF EXISTS public.supply_requests_requested_by_id;
DROP INDEX IF EXISTS public.supply_requests_medication_id;
DROP INDEX IF EXISTS public.supply_requests_is_active;
DROP INDEX IF EXISTS public.supply_requests_clinic_id;
DROP INDEX IF EXISTS public.medications_name;
DROP INDEX IF EXISTS public.medications_is_active;
DROP INDEX IF EXISTS public.inventories_warehouse_id_medication_id;
DROP INDEX IF EXISTS public.inventories_warehouse_id;
DROP INDEX IF EXISTS public.inventories_medication_id;
DROP INDEX IF EXISTS public.inventories_is_active;
DROP INDEX IF EXISTS public.clinics_is_active;
ALTER TABLE IF EXISTS ONLY public.warehouses DROP CONSTRAINT IF EXISTS warehouses_pkey;
ALTER TABLE IF EXISTS ONLY public.warehouses DROP CONSTRAINT IF EXISTS warehouses_name_key1;
ALTER TABLE IF EXISTS ONLY public.warehouses DROP CONSTRAINT IF EXISTS warehouses_name_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key1;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.supply_requests DROP CONSTRAINT IF EXISTS supply_requests_pkey;
ALTER TABLE IF EXISTS ONLY public.medications DROP CONSTRAINT IF EXISTS medications_pkey;
ALTER TABLE IF EXISTS ONLY public.medications DROP CONSTRAINT IF EXISTS medications_code_key1;
ALTER TABLE IF EXISTS ONLY public.medications DROP CONSTRAINT IF EXISTS medications_code_key;
ALTER TABLE IF EXISTS ONLY public.inventories DROP CONSTRAINT IF EXISTS inventories_pkey;
ALTER TABLE IF EXISTS ONLY public.clinics DROP CONSTRAINT IF EXISTS clinics_pkey;
ALTER TABLE IF EXISTS ONLY public.clinics DROP CONSTRAINT IF EXISTS clinics_nit_key1;
ALTER TABLE IF EXISTS ONLY public.clinics DROP CONSTRAINT IF EXISTS clinics_nit_key;
ALTER TABLE IF EXISTS public.warehouses ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.supply_requests ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.medications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inventories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.clinics ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.warehouses_id_seq;
DROP TABLE IF EXISTS public.warehouses;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.supply_requests_id_seq;
DROP TABLE IF EXISTS public.supply_requests;
DROP SEQUENCE IF EXISTS public.medications_id_seq;
DROP TABLE IF EXISTS public.medications;
DROP SEQUENCE IF EXISTS public.inventories_id_seq;
DROP TABLE IF EXISTS public.inventories;
DROP SEQUENCE IF EXISTS public.clinics_id_seq;
DROP TABLE IF EXISTS public.clinics;
DROP TYPE IF EXISTS public.enum_users_role;
DROP TYPE IF EXISTS public.enum_supply_requests_status;
--
-- Name: enum_supply_requests_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_supply_requests_status AS ENUM (
    'PENDING',
    'APPROVED',
    'DISPATCHED',
    'DELIVERED',
    'CANCELLED'
);


--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_users_role AS ENUM (
    'ADMIN',
    'REQUEST_MANAGER'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: clinics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clinics (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    nit character varying(30) NOT NULL,
    responsible_name character varying(120) NOT NULL,
    responsible_email character varying(150),
    responsible_phone character varying(30),
    address character varying(200),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: clinics_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.clinics_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: clinics_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.clinics_id_seq OWNED BY public.clinics.id;


--
-- Name: inventories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventories (
    id integer NOT NULL,
    warehouse_id integer NOT NULL,
    medication_id integer NOT NULL,
    quantity integer NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: inventories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventories_id_seq OWNED BY public.inventories.id;


--
-- Name: medications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medications (
    id integer NOT NULL,
    name character varying(150) NOT NULL,
    code character varying(50) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: medications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.medications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: medications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.medications_id_seq OWNED BY public.medications.id;


--
-- Name: supply_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.supply_requests (
    id integer NOT NULL,
    clinic_id integer NOT NULL,
    medication_id integer NOT NULL,
    warehouse_id integer NOT NULL,
    requested_by_id integer NOT NULL,
    quantity integer NOT NULL,
    status public.enum_supply_requests_status DEFAULT 'PENDING'::public.enum_supply_requests_status NOT NULL,
    notes text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: supply_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.supply_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: supply_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.supply_requests_id_seq OWNED BY public.supply_requests.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password character varying(255) NOT NULL,
    role public.enum_users_role DEFAULT 'REQUEST_MANAGER'::public.enum_users_role NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: warehouses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.warehouses (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    location character varying(200) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


--
-- Name: warehouses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.warehouses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: warehouses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.warehouses_id_seq OWNED BY public.warehouses.id;


--
-- Name: clinics id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinics ALTER COLUMN id SET DEFAULT nextval('public.clinics_id_seq'::regclass);


--
-- Name: inventories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventories ALTER COLUMN id SET DEFAULT nextval('public.inventories_id_seq'::regclass);


--
-- Name: medications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications ALTER COLUMN id SET DEFAULT nextval('public.medications_id_seq'::regclass);


--
-- Name: supply_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests ALTER COLUMN id SET DEFAULT nextval('public.supply_requests_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: warehouses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses ALTER COLUMN id SET DEFAULT nextval('public.warehouses_id_seq'::regclass);


--
-- Data for Name: clinics; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.clinics (id, name, nit, responsible_name, responsible_email, responsible_phone, address, is_active, created_at, updated_at) FROM stdin;
1	Clínica Riwi Norte	901001001-1	Laura Gómez	laura@riwimedicare.com	3001234567	Calle 80 # 45-20	t	2026-08-31 14:45:18.788+00	2026-08-31 14:45:18.788+00
2	Centro Médico Riwi	901002002-2	Carlos Pérez	carlos@riwimedicare.com	3017654321	Carrera 50 # 30-10	t	2026-08-31 14:45:18.794+00	2026-08-31 14:45:18.794+00
\.


--
-- Data for Name: inventories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inventories (id, warehouse_id, medication_id, quantity, is_active, created_at, updated_at) FROM stdin;
1	1	1	500	t	2026-08-31 14:45:18.841+00	2026-08-31 14:45:18.841+00
2	1	2	250	t	2026-08-31 14:45:18.85+00	2026-08-31 14:45:18.85+00
3	1	3	150	t	2026-08-31 14:45:18.856+00	2026-08-31 14:45:18.856+00
4	2	1	300	t	2026-08-31 14:45:18.861+00	2026-08-31 14:45:18.861+00
5	2	3	100	t	2026-08-31 14:45:18.864+00	2026-08-31 14:45:18.864+00
\.


--
-- Data for Name: medications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medications (id, name, code, description, is_active, created_at, updated_at) FROM stdin;
1	Acetaminofén 500 mg	MED-001	Tabletas analgésicas	t	2026-08-31 14:45:18.809+00	2026-08-31 14:45:18.809+00
2	Amoxicilina 500 mg	MED-002	Cápsulas antibióticas	t	2026-08-31 14:45:18.82+00	2026-08-31 14:45:18.82+00
3	Solución salina 500 ml	MED-003	Solución intravenosa	t	2026-08-31 14:45:18.83+00	2026-08-31 14:45:18.83+00
\.


--
-- Data for Name: supply_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.supply_requests (id, clinic_id, medication_id, warehouse_id, requested_by_id, quantity, status, notes, is_active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, email, password, role, is_active, created_at, updated_at) FROM stdin;
1	Administrador	admin@example.com	$2b$10$L7SgoCFP2GB72AqzLB6RA.Ywj.TqonttbCw0aMbp.uEUoLKwJiFoG	ADMIN	t	2026-08-31 14:45:18.704+00	2026-08-31 14:45:18.704+00
2	Gestor de Solicitudes	manager@riwimedicare.com	$2b$10$k.FAkVWf8WqnJtydInY4xeVrapUm/.YV4.lcEftBw9w8RUrWFC7De	REQUEST_MANAGER	t	2026-08-31 14:45:18.783+00	2026-08-31 14:45:18.783+00
\.


--
-- Data for Name: warehouses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.warehouses (id, name, location, is_active, created_at, updated_at) FROM stdin;
1	Almacén Central	Bogotá	t	2026-08-31 14:45:18.798+00	2026-08-31 14:45:18.798+00
2	Almacén Norte	Medellín	t	2026-08-31 14:45:18.802+00	2026-08-31 14:45:18.802+00
\.


--
-- Name: clinics_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.clinics_id_seq', 2, true);


--
-- Name: inventories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inventories_id_seq', 5, true);


--
-- Name: medications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.medications_id_seq', 3, true);


--
-- Name: supply_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.supply_requests_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: warehouses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.warehouses_id_seq', 2, true);


--
-- Name: clinics clinics_nit_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinics
    ADD CONSTRAINT clinics_nit_key UNIQUE (nit);


--
-- Name: clinics clinics_nit_key1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinics
    ADD CONSTRAINT clinics_nit_key1 UNIQUE (nit);


--
-- Name: clinics clinics_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinics
    ADD CONSTRAINT clinics_pkey PRIMARY KEY (id);


--
-- Name: inventories inventories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_pkey PRIMARY KEY (id);


--
-- Name: medications medications_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT medications_code_key UNIQUE (code);


--
-- Name: medications medications_code_key1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT medications_code_key1 UNIQUE (code);


--
-- Name: medications medications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medications
    ADD CONSTRAINT medications_pkey PRIMARY KEY (id);


--
-- Name: supply_requests supply_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests
    ADD CONSTRAINT supply_requests_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_email_key1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key1 UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: warehouses warehouses_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_name_key UNIQUE (name);


--
-- Name: warehouses warehouses_name_key1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_name_key1 UNIQUE (name);


--
-- Name: warehouses warehouses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.warehouses
    ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);


--
-- Name: clinics_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX clinics_is_active ON public.clinics USING btree (is_active);


--
-- Name: inventories_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX inventories_is_active ON public.inventories USING btree (is_active);


--
-- Name: inventories_medication_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX inventories_medication_id ON public.inventories USING btree (medication_id);


--
-- Name: inventories_warehouse_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX inventories_warehouse_id ON public.inventories USING btree (warehouse_id);


--
-- Name: inventories_warehouse_id_medication_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX inventories_warehouse_id_medication_id ON public.inventories USING btree (warehouse_id, medication_id);


--
-- Name: medications_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medications_is_active ON public.medications USING btree (is_active);


--
-- Name: medications_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX medications_name ON public.medications USING btree (name);


--
-- Name: supply_requests_clinic_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_clinic_id ON public.supply_requests USING btree (clinic_id);


--
-- Name: supply_requests_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_is_active ON public.supply_requests USING btree (is_active);


--
-- Name: supply_requests_medication_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_medication_id ON public.supply_requests USING btree (medication_id);


--
-- Name: supply_requests_requested_by_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_requested_by_id ON public.supply_requests USING btree (requested_by_id);


--
-- Name: supply_requests_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_status ON public.supply_requests USING btree (status);


--
-- Name: supply_requests_warehouse_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX supply_requests_warehouse_id ON public.supply_requests USING btree (warehouse_id);


--
-- Name: users_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_is_active ON public.users USING btree (is_active);


--
-- Name: users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_role ON public.users USING btree (role);


--
-- Name: warehouses_is_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX warehouses_is_active ON public.warehouses USING btree (is_active);


--
-- Name: inventories inventories_medication_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_medication_id_fkey FOREIGN KEY (medication_id) REFERENCES public.medications(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: inventories inventories_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: supply_requests supply_requests_clinic_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests
    ADD CONSTRAINT supply_requests_clinic_id_fkey FOREIGN KEY (clinic_id) REFERENCES public.clinics(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: supply_requests supply_requests_medication_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests
    ADD CONSTRAINT supply_requests_medication_id_fkey FOREIGN KEY (medication_id) REFERENCES public.medications(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: supply_requests supply_requests_requested_by_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests
    ADD CONSTRAINT supply_requests_requested_by_id_fkey FOREIGN KEY (requested_by_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: supply_requests supply_requests_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.supply_requests
    ADD CONSTRAINT supply_requests_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict lg35Br6K01ZnQtITbN83hwo5pX7dOLA3Zdj8tzKlG24AkxznWDpOQc60XPZKfMS

