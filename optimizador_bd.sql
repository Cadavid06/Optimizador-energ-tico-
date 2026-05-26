--
-- PostgreSQL database dump
--

\restrict JhNlMEE2f2cdD65aETIg7QqysU3s3hy2GilyLlUe4N18toWhjTfdRdQ4QYBB5ky

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

-- Started on 2026-05-05 00:59:46

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 218 (class 1259 OID 49229)
-- Name: categoria; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categoria (
    id integer NOT NULL,
    nombre character varying(60) NOT NULL,
    descripcion character varying(200)
);


ALTER TABLE public.categoria OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 49228)
-- Name: categoria_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categoria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categoria_id_seq OWNER TO postgres;

--
-- TOC entry 4972 (class 0 OID 0)
-- Dependencies: 217
-- Name: categoria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categoria_id_seq OWNED BY public.categoria.id;


--
-- TOC entry 220 (class 1259 OID 49238)
-- Name: electrodomestico_catalogo; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.electrodomestico_catalogo (
    id integer NOT NULL,
    categoria_id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    potencia_w numeric(8,2) NOT NULL,
    descripcion character varying(200),
    es_personalizado boolean DEFAULT false NOT NULL,
    CONSTRAINT electrodomestico_catalogo_potencia_w_check CHECK ((potencia_w > (0)::numeric))
);


ALTER TABLE public.electrodomestico_catalogo OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 49237)
-- Name: electrodomestico_catalogo_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.electrodomestico_catalogo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.electrodomestico_catalogo_id_seq OWNER TO postgres;

--
-- TOC entry 4973 (class 0 OID 0)
-- Dependencies: 219
-- Name: electrodomestico_catalogo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.electrodomestico_catalogo_id_seq OWNED BY public.electrodomestico_catalogo.id;


--
-- TOC entry 226 (class 1259 OID 49278)
-- Name: electrodomestico_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.electrodomestico_usuario (
    id integer NOT NULL,
    sesion_id integer NOT NULL,
    catalogo_id integer,
    potencia_w numeric(8,2) NOT NULL,
    potencia_personalizada boolean DEFAULT false NOT NULL,
    horas_min_dia numeric(4,2) NOT NULL,
    horas_max_dia numeric(4,2) NOT NULL,
    es_fijo boolean DEFAULT false NOT NULL,
    CONSTRAINT electrodomestico_usuario_check CHECK ((horas_max_dia >= horas_min_dia)),
    CONSTRAINT electrodomestico_usuario_horas_min_dia_check CHECK ((horas_min_dia >= (0)::numeric)),
    CONSTRAINT electrodomestico_usuario_potencia_w_check CHECK ((potencia_w > (0)::numeric))
);


ALTER TABLE public.electrodomestico_usuario OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 49277)
-- Name: electrodomestico_usuario_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.electrodomestico_usuario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.electrodomestico_usuario_id_seq OWNER TO postgres;

--
-- TOC entry 4974 (class 0 OID 0)
-- Dependencies: 225
-- Name: electrodomestico_usuario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.electrodomestico_usuario_id_seq OWNED BY public.electrodomestico_usuario.id;


--
-- TOC entry 228 (class 1259 OID 49300)
-- Name: resultado_optimizacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.resultado_optimizacion (
    id integer NOT NULL,
    sesion_id integer NOT NULL,
    electrodomestico_usuario_id integer NOT NULL,
    horas_optimas numeric(4,2) NOT NULL,
    reduccion_horas numeric(4,2) NOT NULL,
    ahorro_kwh numeric(8,4) NOT NULL
);


ALTER TABLE public.resultado_optimizacion OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 49299)
-- Name: resultado_optimizacion_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.resultado_optimizacion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.resultado_optimizacion_id_seq OWNER TO postgres;

--
-- TOC entry 4975 (class 0 OID 0)
-- Dependencies: 227
-- Name: resultado_optimizacion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.resultado_optimizacion_id_seq OWNED BY public.resultado_optimizacion.id;


--
-- TOC entry 224 (class 1259 OID 49265)
-- Name: sesion_optimizacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sesion_optimizacion (
    id integer NOT NULL,
    usuario_id integer NOT NULL,
    fecha timestamp without time zone DEFAULT now() NOT NULL,
    periodo_facturacion character varying(30),
    consumo_kwh_reportado numeric(8,2) NOT NULL,
    costo_unitario_pleno numeric(10,2) NOT NULL,
    subsidio_unitario numeric(10,2) NOT NULL,
    umbral_kwh numeric(8,2) NOT NULL,
    consumo_actual_kwh numeric(8,2),
    consumo_optimizado_kwh numeric(8,2),
    costo_actual_cop numeric(12,2),
    costo_optimizado_cop numeric(12,2),
    ahorro_cop numeric(12,2),
    excedente_kwh numeric(8,2)
);


ALTER TABLE public.sesion_optimizacion OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 49264)
-- Name: sesion_optimizacion_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sesion_optimizacion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sesion_optimizacion_id_seq OWNER TO postgres;

--
-- TOC entry 4976 (class 0 OID 0)
-- Dependencies: 223
-- Name: sesion_optimizacion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sesion_optimizacion_id_seq OWNED BY public.sesion_optimizacion.id;


--
-- TOC entry 222 (class 1259 OID 49252)
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash character varying(255) NOT NULL,
    estrato smallint NOT NULL,
    municipio character varying(100),
    fecha_registro timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT usuario_estrato_check CHECK (((estrato >= 1) AND (estrato <= 3)))
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 49251)
-- Name: usuario_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_id_seq OWNER TO postgres;

--
-- TOC entry 4977 (class 0 OID 0)
-- Dependencies: 221
-- Name: usuario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_id_seq OWNED BY public.usuario.id;


--
-- TOC entry 4767 (class 2604 OID 49232)
-- Name: categoria id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria ALTER COLUMN id SET DEFAULT nextval('public.categoria_id_seq'::regclass);


--
-- TOC entry 4768 (class 2604 OID 49241)
-- Name: electrodomestico_catalogo id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_catalogo ALTER COLUMN id SET DEFAULT nextval('public.electrodomestico_catalogo_id_seq'::regclass);


--
-- TOC entry 4774 (class 2604 OID 49281)
-- Name: electrodomestico_usuario id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_usuario ALTER COLUMN id SET DEFAULT nextval('public.electrodomestico_usuario_id_seq'::regclass);


--
-- TOC entry 4777 (class 2604 OID 49303)
-- Name: resultado_optimizacion id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.resultado_optimizacion ALTER COLUMN id SET DEFAULT nextval('public.resultado_optimizacion_id_seq'::regclass);


--
-- TOC entry 4772 (class 2604 OID 49268)
-- Name: sesion_optimizacion id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesion_optimizacion ALTER COLUMN id SET DEFAULT nextval('public.sesion_optimizacion_id_seq'::regclass);


--
-- TOC entry 4770 (class 2604 OID 49255)
-- Name: usuario id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id SET DEFAULT nextval('public.usuario_id_seq'::regclass);


--
-- TOC entry 4956 (class 0 OID 49229)
-- Dependencies: 218
-- Data for Name: categoria; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categoria (id, nombre, descripcion) FROM stdin;
1	Climatización	Ventiladores, aires acondicionados y equipos de control de temperatura
2	Refrigeración	Neveras, congeladores y enfriadores
3	Entretenimiento	Televisores, equipos de sonido, consolas y computadores
4	Cocina	Electrodomésticos para preparación y cocción de alimentos
5	Lavado y planchado	Lavadoras, secadoras y planchas
6	Iluminación	Bombillos, lámparas y tubos fluorescentes
7	Carga de dispositivos	Cargadores de celular, tablet, portátil y otros dispositivos
8	Bombeo y motor	Motobombas, hidroneumáticos y equipos de motor eléctrico
9	Higiene personal	Secadores de cabello, afeitadoras y cepillos eléctricos
10	Otros	Electrodomésticos que no corresponden a las categorías anteriores
\.


--
-- TOC entry 4958 (class 0 OID 49238)
-- Dependencies: 220
-- Data for Name: electrodomestico_catalogo; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.electrodomestico_catalogo (id, categoria_id, nombre, potencia_w, descripcion, es_personalizado) FROM stdin;
1	1	Ventilador de techo 3 aspas	55.00	Ventilador de techo estándar residencial, 3 aspas	f
2	1	Ventilador de techo 4 aspas	65.00	Ventilador de techo 4 aspas, mayor caudal de aire	f
3	1	Ventilador de techo con luz	80.00	Ventilador de techo con luminaria integrada	f
4	1	Ventilador de pie estándar	50.00	Ventilador de pie oscilante, uso residencial	f
5	1	Ventilador de pie industrial	120.00	Ventilador de pie de alto caudal	f
6	1	Ventilador de mesa	35.00	Ventilador de sobremesa pequeño	f
7	1	Ventilador de torre	45.00	Ventilador vertical tipo torre, oscilante	f
8	1	Ventilador de ventana	40.00	Ventilador fijo para ventana	f
9	1	Aire acondicionado 9000 BTU	900.00	Minisplit o unidad de ventana 9000 BTU	f
10	1	Aire acondicionado 12000 BTU	1150.00	Minisplit o unidad de ventana 12000 BTU	f
11	1	Aire acondicionado 18000 BTU	1700.00	Minisplit 18000 BTU, sala o habitación grande	f
12	1	Aire acondicionado 24000 BTU	2200.00	Minisplit 24000 BTU, espacios grandes	f
13	1	Aire acondicionado portátil	1300.00	Unidad portátil sin instalación fija	f
14	1	Calefactor eléctrico	1500.00	Calefactor de resistencia eléctrica	f
15	2	Nevera pequeña (100-200 L)	130.00	Nevera de una puerta, hasta 200 litros	f
16	2	Nevera mediana (200-350 L)	160.00	Nevera de dos puertas, 200-350 litros	f
17	2	Nevera grande (350-500 L)	200.00	Nevera de dos puertas o francesa, 350-500 litros	f
18	2	Nevera no frost mediana	180.00	Nevera con sistema no frost automático	f
19	2	Nevera no frost grande	220.00	Nevera no frost de gran capacidad	f
20	2	Congelador horizontal (chest)	150.00	Congelador tipo cofre horizontal	f
21	2	Congelador vertical	170.00	Congelador vertical de una puerta	f
22	2	Enfriador de agua (botellón)	90.00	Dispensador de agua fría y caliente	f
23	2	Mini nevera / nevera de bar	60.00	Nevera pequeña para cuartos o bares	f
24	2	Nevera exhibidora vertical	350.00	Nevera exhibidora de puertas de vidrio	f
25	3	Televisor LED 24 pulgadas	30.00	TV LED 24", resolución HD	f
26	3	Televisor LED 32 pulgadas	55.00	TV LED 32", resolución HD	f
27	3	Televisor LED 43 pulgadas	80.00	TV LED 43", Full HD o 4K	f
28	3	Televisor LED 50 pulgadas	100.00	TV LED 50", resolución 4K	f
29	3	Televisor LED 55 pulgadas	120.00	TV LED 55", resolución 4K	f
30	3	Televisor LED 65 pulgadas	150.00	TV LED 65", resolución 4K	f
31	3	Televisor tubo (CRT)	120.00	TV de tubo catódico, alto consumo	f
32	3	Equipo de sonido mini componente	80.00	Minicomponente con amplificador	f
33	3	Equipo de sonido tipo torre	150.00	Torre de sonido de alta potencia	f
34	3	Parlante Bluetooth portátil	10.00	Parlante inalámbrico recargable	f
35	3	Consola de videojuegos (PS4/Xbox)	150.00	Consola de videojuegos generación actual	f
36	3	Consola de videojuegos (PS5)	200.00	Consola de última generación	f
37	3	Computador de escritorio	200.00	PC de escritorio con monitor	f
38	3	Monitor LED 24 pulgadas	25.00	Monitor LED independiente 24"	f
39	3	Computador portátil (laptop)	45.00	Portátil estándar con cargador conectado	f
40	3	Proyector multimedia	250.00	Videoproyector doméstico o educativo	f
41	3	Decodificador / set-top box	15.00	Decodificador de señal de cable o satelital	f
42	3	Router WiFi doméstico	10.00	Enrutador inalámbrico residencial	f
43	3	Impresora inkjet	30.00	Impresora de inyección de tinta	f
44	3	Impresora láser	400.00	Impresora láser durante impresión	f
45	4	Licuadora doméstica estándar	300.00	Licuadora de uso doméstico	f
46	4	Licuadora alta potencia	700.00	Licuadora de alta velocidad tipo Ninja	f
47	4	Microondas 20 L	700.00	Horno microondas 20 litros	f
48	4	Microondas 28-30 L	900.00	Horno microondas 28-30 litros	f
49	4	Horno eléctrico de mesa	1500.00	Horno eléctrico de sobremesa	f
50	4	Tostadora 2 ranuras	800.00	Tostadora eléctrica de 2 ranuras	f
51	4	Tostadora 4 ranuras	1400.00	Tostadora eléctrica de 4 ranuras	f
52	4	Cafetera de goteo	900.00	Cafetera eléctrica de filtro goteo	f
53	4	Cafetera espresso	1200.00	Máquina de café espresso doméstica	f
54	4	Hervidor eléctrico (kettle)	1500.00	Hervidor de agua 1.7 litros	f
55	4	Sanduchera / waflera	700.00	Sanduchera o waflera eléctrica	f
56	4	Freidora de aire 3-4 L	1400.00	Air Fryer de 3 a 4 litros	f
57	4	Freidora de aire 5-6 L	1700.00	Air Fryer de 5 a 6 litros	f
58	4	Freidora eléctrica de aceite	1800.00	Freidora tradicional eléctrica	f
59	4	Procesador de alimentos	350.00	Procesador multipropósito	f
60	4	Batidora de mano	250.00	Batidora de varillas de mano	f
61	4	Batidora pedestal	300.00	Batidora de pedestal tipo KitchenAid	f
62	4	Estufa eléctrica 2 hornillas	2000.00	Estufa de 2 hornillas de resistencia	f
63	4	Estufa de inducción 1 hornilla	2000.00	Placa de inducción de una hornilla	f
64	4	Estufa de inducción 2 hornillas	3500.00	Placa de inducción de dos hornillas	f
65	4	Arrocera eléctrica 1.8 L	500.00	Arrocera automática 1.8 litros	f
66	4	Olla eléctrica de presión	1000.00	Olla de presión eléctrica multipropósito	f
67	5	Lavadora carga frontal 7-8 kg	1800.00	Lavadora de carga frontal	f
68	5	Lavadora carga frontal 10-12 kg	2000.00	Lavadora de carga frontal alta capacidad	f
69	5	Lavadora carga superior 7-8 kg	500.00	Lavadora de carga superior sin calefacción	f
70	5	Lavadora carga superior 10-12 kg	600.00	Lavadora de carga superior gran capacidad	f
71	5	Secadora de ropa eléctrica	5000.00	Secadora de tambor eléctrica	f
72	5	Lavadora-secadora combinada	2200.00	Equipo combinado lavado y secado	f
73	5	Centrifugadora de ropa	200.00	Centrifugadora independiente	f
74	5	Plancha de ropa a vapor	2000.00	Plancha de ropa con generador de vapor	f
75	5	Plancha de ropa seca	1200.00	Plancha de ropa sin vapor	f
76	6	Bombillo LED 4W	4.00	Bombillo LED, equivalente incandescente 40W	f
77	6	Bombillo LED 7W	7.00	Bombillo LED estándar, equiv. 60W	f
78	6	Bombillo LED 10W	10.00	Bombillo LED de mayor flujo luminoso	f
79	6	Bombillo LED 13W	13.00	Bombillo LED de alta potencia	f
80	6	Bombillo ahorrador CFL 15W	15.00	Bombillo fluorescente compacto tipo espiral	f
81	6	Bombillo ahorrador CFL 20W	20.00	Bombillo fluorescente compacto mayor potencia	f
82	6	Bombillo incandescente 60W	60.00	Bombillo incandescente tradicional	f
83	6	Bombillo incandescente 100W	100.00	Bombillo incandescente alta potencia	f
84	6	Tubo fluorescente T8 18W	18.00	Tubo fluorescente lineal 60 cm	f
85	6	Tubo fluorescente T8 36W	36.00	Tubo fluorescente lineal 120 cm	f
86	6	Lámpara de techo LED 24W	24.00	Plafón LED de techo	f
87	6	Lámpara de escritorio LED	10.00	Lámpara de escritorio bajo consumo	f
88	6	Reflector LED exterior 50W	50.00	Reflector LED para zonas exteriores	f
89	7	Cargador de celular estándar	5.00	Cargador USB de smartphone 5W	f
90	7	Cargador celular carga rápida	18.00	Cargador con carga rápida 18-25W	f
91	7	Cargador de tablet	12.00	Cargador de tableta 10-15W	f
92	7	Cargador de portátil 45W	45.00	Adaptador para laptop ultrabook	f
93	7	Cargador de portátil 65W	65.00	Adaptador para laptop estándar	f
94	7	Cargador de portátil 90W	90.00	Adaptador para laptop alto rendimiento	f
95	7	Cargador de audífonos inalámbricos	3.00	Base de carga para audífonos Bluetooth	f
96	7	Cargador de smartwatch	2.00	Cargador magnético de reloj inteligente	f
97	7	Cargador de cámara fotográfica	8.00	Cargador de batería para cámara	f
98	8	Motobomba doméstica 0.5 HP	370.00	Bomba de agua residencial media potencia	f
99	8	Motobomba doméstica 1 HP	750.00	Bomba de agua residencial 1 HP	f
100	8	Motobomba doméstica 1.5 HP	1100.00	Bomba de agua para dos o más pisos	f
101	8	Sistema hidroneumático 1 HP	750.00	Presurizador con tanque hidroneumático	f
102	8	Electrobomba sumergible 0.5 HP	370.00	Bomba sumergible para pozos o aljibes	f
103	8	Taladro eléctrico doméstico	600.00	Taladro percutor de uso doméstico	f
104	8	Pulidora / esmeriladora angular	1000.00	Pulidora de disco para construcción	f
105	8	Compresor de aire pequeño	750.00	Compresor de aire portátil doméstico	f
106	9	Secador de cabello 1200W	1200.00	Secador de cabello potencia media	f
107	9	Secador de cabello 1800W	1800.00	Secador de cabello alta potencia	f
108	9	Secador de cabello 2200W	2200.00	Secador de cabello profesional	f
109	9	Plancha de cabello cerámica	40.00	Plancha alisadora con placas cerámicas	f
110	9	Rizadora de cabello	40.00	Rizadora eléctrica para cabello	f
111	9	Afeitadora eléctrica (en carga)	5.00	Afeitadora recargable mientras carga	f
112	9	Cepillo de dientes eléctrico	2.00	Cepillo dental eléctrico recargable	f
113	9	Masajeador eléctrico	40.00	Masajeador eléctrico corporal	f
114	10	Aspiradora doméstica	900.00	Aspiradora de uso doméstico estándar	f
115	10	Aspiradora robot	30.00	Robot aspirador autónomo	f
116	10	Lustradora de pisos	600.00	Lustradora o enceradota eléctrica	f
117	10	Alarma de seguridad (central)	8.00	Central de alarma residencial	f
118	10	Cámara de seguridad IP	5.00	Cámara de vigilancia IP	f
119	10	UPS / regulador de voltaje	30.00	UPS doméstico en standby	f
120	10	Ventilador de baño / extractor	15.00	Extractor de aire para baño o cocina	f
121	10	Ducha eléctrica / calentador paso	3500.00	Ducha eléctrica o calentador instantáneo	f
122	10	Calentador de agua tanque 40 gal	4000.00	Calentador tipo tanque acumulador eléctrico	f
\.


--
-- TOC entry 4964 (class 0 OID 49278)
-- Dependencies: 226
-- Data for Name: electrodomestico_usuario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.electrodomestico_usuario (id, sesion_id, catalogo_id, potencia_w, potencia_personalizada, horas_min_dia, horas_max_dia, es_fijo) FROM stdin;
\.


--
-- TOC entry 4966 (class 0 OID 49300)
-- Dependencies: 228
-- Data for Name: resultado_optimizacion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.resultado_optimizacion (id, sesion_id, electrodomestico_usuario_id, horas_optimas, reduccion_horas, ahorro_kwh) FROM stdin;
\.


--
-- TOC entry 4962 (class 0 OID 49265)
-- Dependencies: 224
-- Data for Name: sesion_optimizacion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sesion_optimizacion (id, usuario_id, fecha, periodo_facturacion, consumo_kwh_reportado, costo_unitario_pleno, subsidio_unitario, umbral_kwh, consumo_actual_kwh, consumo_optimizado_kwh, costo_actual_cop, costo_optimizado_cop, ahorro_cop, excedente_kwh) FROM stdin;
\.


--
-- TOC entry 4960 (class 0 OID 49252)
-- Dependencies: 222
-- Data for Name: usuario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario (id, nombre, email, password_hash, estrato, municipio, fecha_registro) FROM stdin;
\.


--
-- TOC entry 4978 (class 0 OID 0)
-- Dependencies: 217
-- Name: categoria_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categoria_id_seq', 10, true);


--
-- TOC entry 4979 (class 0 OID 0)
-- Dependencies: 219
-- Name: electrodomestico_catalogo_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.electrodomestico_catalogo_id_seq', 122, true);


--
-- TOC entry 4980 (class 0 OID 0)
-- Dependencies: 225
-- Name: electrodomestico_usuario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.electrodomestico_usuario_id_seq', 1, false);


--
-- TOC entry 4981 (class 0 OID 0)
-- Dependencies: 227
-- Name: resultado_optimizacion_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.resultado_optimizacion_id_seq', 1, false);


--
-- TOC entry 4982 (class 0 OID 0)
-- Dependencies: 223
-- Name: sesion_optimizacion_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sesion_optimizacion_id_seq', 1, false);


--
-- TOC entry 4983 (class 0 OID 0)
-- Dependencies: 221
-- Name: usuario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuario_id_seq', 1, false);


--
-- TOC entry 4784 (class 2606 OID 49236)
-- Name: categoria categoria_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_nombre_key UNIQUE (nombre);


--
-- TOC entry 4786 (class 2606 OID 49234)
-- Name: categoria categoria_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_pkey PRIMARY KEY (id);


--
-- TOC entry 4788 (class 2606 OID 49245)
-- Name: electrodomestico_catalogo electrodomestico_catalogo_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_catalogo
    ADD CONSTRAINT electrodomestico_catalogo_pkey PRIMARY KEY (id);


--
-- TOC entry 4798 (class 2606 OID 49288)
-- Name: electrodomestico_usuario electrodomestico_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_usuario
    ADD CONSTRAINT electrodomestico_usuario_pkey PRIMARY KEY (id);


--
-- TOC entry 4803 (class 2606 OID 49305)
-- Name: resultado_optimizacion resultado_optimizacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.resultado_optimizacion
    ADD CONSTRAINT resultado_optimizacion_pkey PRIMARY KEY (id);


--
-- TOC entry 4796 (class 2606 OID 49271)
-- Name: sesion_optimizacion sesion_optimizacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesion_optimizacion
    ADD CONSTRAINT sesion_optimizacion_pkey PRIMARY KEY (id);


--
-- TOC entry 4791 (class 2606 OID 49263)
-- Name: usuario usuario_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_email_key UNIQUE (email);


--
-- TOC entry 4793 (class 2606 OID 49261)
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id);


--
-- TOC entry 4789 (class 1259 OID 49316)
-- Name: idx_catalogo_categoria; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_catalogo_categoria ON public.electrodomestico_catalogo USING btree (categoria_id);


--
-- TOC entry 4799 (class 1259 OID 49318)
-- Name: idx_eu_catalogo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_eu_catalogo ON public.electrodomestico_usuario USING btree (catalogo_id);


--
-- TOC entry 4800 (class 1259 OID 49317)
-- Name: idx_eu_sesion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_eu_sesion ON public.electrodomestico_usuario USING btree (sesion_id);


--
-- TOC entry 4801 (class 1259 OID 49320)
-- Name: idx_resultado_sesion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_resultado_sesion ON public.resultado_optimizacion USING btree (sesion_id);


--
-- TOC entry 4794 (class 1259 OID 49319)
-- Name: idx_sesion_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sesion_usuario ON public.sesion_optimizacion USING btree (usuario_id);


--
-- TOC entry 4804 (class 2606 OID 49246)
-- Name: electrodomestico_catalogo electrodomestico_catalogo_categoria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_catalogo
    ADD CONSTRAINT electrodomestico_catalogo_categoria_id_fkey FOREIGN KEY (categoria_id) REFERENCES public.categoria(id);


--
-- TOC entry 4806 (class 2606 OID 49294)
-- Name: electrodomestico_usuario electrodomestico_usuario_catalogo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_usuario
    ADD CONSTRAINT electrodomestico_usuario_catalogo_id_fkey FOREIGN KEY (catalogo_id) REFERENCES public.electrodomestico_catalogo(id);


--
-- TOC entry 4807 (class 2606 OID 49289)
-- Name: electrodomestico_usuario electrodomestico_usuario_sesion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.electrodomestico_usuario
    ADD CONSTRAINT electrodomestico_usuario_sesion_id_fkey FOREIGN KEY (sesion_id) REFERENCES public.sesion_optimizacion(id);


--
-- TOC entry 4808 (class 2606 OID 49311)
-- Name: resultado_optimizacion resultado_optimizacion_electrodomestico_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.resultado_optimizacion
    ADD CONSTRAINT resultado_optimizacion_electrodomestico_usuario_id_fkey FOREIGN KEY (electrodomestico_usuario_id) REFERENCES public.electrodomestico_usuario(id);


--
-- TOC entry 4809 (class 2606 OID 49306)
-- Name: resultado_optimizacion resultado_optimizacion_sesion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.resultado_optimizacion
    ADD CONSTRAINT resultado_optimizacion_sesion_id_fkey FOREIGN KEY (sesion_id) REFERENCES public.sesion_optimizacion(id);


--
-- TOC entry 4805 (class 2606 OID 49272)
-- Name: sesion_optimizacion sesion_optimizacion_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesion_optimizacion
    ADD CONSTRAINT sesion_optimizacion_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuario(id);


-- Completed on 2026-05-05 00:59:46

--
-- PostgreSQL database dump complete
--

\unrestrict JhNlMEE2f2cdD65aETIg7QqysU3s3hy2GilyLlUe4N18toWhjTfdRdQ4QYBB5ky

