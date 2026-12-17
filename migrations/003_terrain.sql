alter table communities add column if not exists links text not null default '';

update whatsapp_threads set event_id = null where event_id is not null;
delete from registrations;
delete from events;
delete from referents;

update communities set
  name = 'Les Pros De La Tech',
  slug = 'les-pros-de-la-tech',
  summary = 'La Tech comme une passion. Communauté loméenne qui partage, apprend et organise les Tech Meetup.',
  description = 'Unis par la passion de la Tech, pour partager, apprendre et exceller ensemble. Spécialités publiées : technologie, informatique, design, développement web. Fondée en 2024. Organise les Tech Meetup. La 6e édition, Tech Meetup #6 × Notion Fest, a lieu le 19 décembre 2026 à l''Institut français du Togo, avec Notion Togo.',
  domains = array['Tech','Numérique'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Communauté tech de Lomé',
  is_public = true,
  links = 'https://www.linkedin.com/company/les-pros-de-la-tech',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000001';

update communities set
  name = 'Association des Jeunes Nocodeurs (JNC Africa)',
  slug = 'jeunes-nocodeurs',
  summary = 'Démocratiser le numérique, le nocode et l''intelligence artificielle auprès des jeunes africains.',
  description = 'Organisation basée à Lomé, plus de 300 membres, fondée en 2024. Slogan publié : « C''est comme dans vos rêves mais encore plus facile ! ». A organisé la Journée de l''IA et co-organisé Design for Kids 2 à l''Institut français du Togo.',
  domains = array['No-code','IA'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Jeunes, nocode et intelligence artificielle',
  is_public = true,
  links = E'https://tg.linkedin.com/company/jeunesnocodeurs\nhttps://nocodeurs.com/a-propos/\nhttps://jeunesnocodeurs.africa',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000002';

update communities set
  name = 'Friends of Figma, Lomé',
  slug = 'friends-of-figma-lome',
  summary = 'Chapitre Friends of Figma à Lomé : rencontres, réseau et pratique du design.',
  description = 'Page officielle : rencontrer des designers, développer son réseau et renforcer ses compétences en design, en ligne ou en présentiel. Premier chapitre Friends of Figma au Togo, fondé en 2022. Co-organise Design for Kids 2 à la médiathèque de l''Institut.',
  domains = array['Design','UX'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Designers et personnes qui pratiquent l''UX',
  is_public = true,
  links = E'https://friends.figma.com/lome-togo/\nhttps://tg.linkedin.com/company/friends-of-figma-lom%C3%A9',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000003';

update communities set
  name = 'Notion Togo',
  slug = 'notion-togo',
  summary = 'Première communauté Notion en Afrique francophone. Think it, Make it.',
  description = 'Présentée aussi comme la première communauté Notion en Afrique de l''Ouest. Fondée en 2023. Co-organise le Notion Fest × Tech Meetup du 19 décembre 2026 à l''Institut français du Togo.',
  domains = array['Notion','Productivité'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Personnes qui utilisent Notion',
  is_public = true,
  links = 'https://tg.linkedin.com/company/notion-togo',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000004';

update communities set
  name = 'Cursor Togo',
  slug = 'cursor-togo',
  summary = 'Communauté loméenne qui explore les outils d''IA pour le développement.',
  description = 'Le site de l''Institut la décrit lors du Grok Bot Meetup : une communauté technologique installée à l''Institut pour une session dédiée aux outils de demain, avec une trentaine d''événements à son actif. Sur Luma, le meetup est présenté par Cursor Togo Community. Aucune communauté distincte nommée « Grok Bot Togo » n''a été trouvée.',
  domains = array['IA','Développement'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Développeurs et personnes qui pratiquent l''IA',
  is_public = true,
  links = E'https://institutfrancais-togo.com/events/lintelligence-artificielle-au-service-des-developpeurs/\nhttps://luma.com/cursor-ec8v',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000005';

update communities set
  name = 'GDG Lomé',
  slug = 'gdg-lome',
  summary = 'Google Developer Groups de Lomé. Organise le DevFest Lomé.',
  description = 'Chapitre Google Developer Groups, 2 135 membres sur la plateforme GDG. Événements récents cités : DevFest Lomé 2026, webinaire pour créer un agent IA avec Google ADK, Advanced Firebase, Build with AI / I/O Extended Lome. Le DevFest Lomé 2026, les 12 et 13 décembre, thème Agritech, a lieu à l''Hôtel Sarakawa et non à l''Institut.',
  domains = array['Développement','Google'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Développeuses et développeurs',
  is_public = true,
  links = E'https://gdg.community.dev/gdg-lome/\nhttps://devfest.gdglome.org/\nhttps://tg.linkedin.com/company/gdg-lome',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000006';

update communities set
  name = 'Python Togo',
  slug = 'python-togo',
  summary = 'Communauté Python du Togo. Organise la PyCon Togo.',
  description = 'Le site de la PyCon Togo 2026 indique que la communauté Python Togo continue ses activités toute l''année.',
  domains = array['Python'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Personnes qui pratiquent Python',
  is_public = true,
  links = E'https://www.pytogo.org/\nhttps://pycontg.pytogo.org/',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000007';

update communities set
  name = 'Data Community Togo (DaCoT)',
  slug = 'dacot',
  summary = 'Communauté data du Togo. Co-organise le Robotics for Good Youth Challenge avec TIDD.',
  description = 'Avec TIDD, en partenariat avec l''Institut français du Togo : qualification nationale du Robotics for Good Youth Challenge le 27 mars 2026, pour les jeunes de 10 à 18 ans. L''heure n''est pas publiée dans la fiche vérifiée, la séance n''est donc pas au planning.',
  domains = array['Data','Robotique'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Data, robotique, jeunes de 10 à 18 ans',
  is_public = true,
  links = E'https://institutfrancais-togo.com/events/robotics-for-good-youth-challenge-qualification-national-togo/\nhttps://tg.linkedin.com/company/data-community-togo',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000008';

update communities set
  name = 'TIDD',
  slug = 'tidd',
  summary = 'Technologies et Innovations pour le Développement Durable.',
  description = 'Partenaire de l''Institut pour les compétitions Minecraft Education du Novembre Numérique 2025 et 2026, et pour le Robotics for Good Youth Challenge avec DaCoT.',
  domains = array['Innovation','STEM'],
  status = 'active',
  neighborhood = 'Lomé',
  audience = 'Innovation et STEM',
  is_public = true,
  links = E'https://institutfrancais-togo.com/events/competition-minecraft-education-2eme-edition/\nhttps://institutfrancais-togo.com/events/novembre-numerique-2025-batir-les-cites-de-demain-brique-par-brique/\nhttps://institutfrancais-togo.com/events/robotics-for-good-youth-challenge-qualification-national-togo/',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-000000000009';

update communities set
  name = 'Institut français du Togo',
  slug = 'institut-francais-du-togo',
  summary = 'L''Institut à Lomé : accueil, médiathèque, fablab et salles.',
  description = 'Avenue du Général de Gaulle, BP 2090 Lomé. Téléphone (+228) 22 53 58 00. Accueil : mardi au samedi, 8h–13h et 14h30–17h. Médiathèque (fablab, espace VR, jeux vidéo) : mardi, mercredi, vendredi et samedi 9h–18h, jeudi 10h30–18h, fermée le lundi. Les programmes 2026 ne publient pas d''ouverture le dimanche. Cette fiche porte les séances de l''Institut quand une communauté tech n''est pas nommée comme organisatrice.',
  domains = array['Institut','Médiathèque'],
  status = 'active',
  neighborhood = 'Avenue du Général de Gaulle, Lomé',
  audience = 'Public de l''Institut',
  is_public = true,
  links = E'https://institutfrancais-togo.com/\nhttps://institutfrancais-togo.com/mediatheque/',
  updated_at = now()
where id = 'c1000000-0000-4000-8000-00000000000a';

insert into events (id, community_id, title, summary, description, starts_at, ends_at, location, status, attendance_count, youth_count, notes, report, report_source, is_public) values
('e2000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000005',
 'Grok Bot Meetup Togo',
 'Session de Cursor Togo à l''IFT : THINK WITH GROK.',
 'Keynote Grok Bot et panel « L''IA et notre avenir ». La page de l''Institut, le même jour, titre aussi « L''intelligence artificielle au service des développeurs ». Présenté par Cursor Togo Community. Partenaire cité : Forge4Africa. Heure Luma : 9h–13h. La page de l''Institut indique 9h.',
 '2026-09-12 09:00:00+00', '2026-09-12 13:00:00+00',
 'Auditorium de l''IFT, Institut français du Togo', 'done', 0, 0,
 'Présences non publiées : le compteur reste à zéro tant qu''il n''est pas saisi.', '', '', true),
('e2000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-00000000000a',
 'Vibe Coding : développer avec l''intelligence artificielle',
 'Atelier du Novembre Numérique, au Fablab.',
 'Programme Nov-Déc 2026 : mercredi 11 novembre, 14h30, Fablab. L''animateur n''est pas nommé. Heure de fin non publiée ; fin de planning à 17h, pendant l''ouverture de la médiathèque.',
 '2026-11-11 14:30:00+00', '2026-11-11 17:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-00000000000a',
 'Design for Kids',
 'Atelier du Novembre Numérique, à partir de 10 ans.',
 'Programme Nov-Déc 2026 : samedi 14 novembre, 14h30, Fablab. Distinct de Design for Kids 2, le 5 décembre. Heure de fin non publiée ; fin de planning à 17h.',
 '2026-11-14 14:30:00+00', '2026-11-14 17:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000004', 'c1000000-0000-4000-8000-00000000000a',
 'Passez au design d''interface !',
 'Atelier design du Novembre Numérique, au Fablab.',
 'Mercredi 18 novembre 2026, 14h30, Fablab. Heure de fin non publiée ; fin de planning à 17h.',
 '2026-11-18 14:30:00+00', '2026-11-18 17:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000005', 'c1000000-0000-4000-8000-000000000002',
 'Journée des Créateurs',
 'Création vidéo, art oratoire et Social Media Design.',
 'Association des Jeunes Nocodeurs. Le programme de l''Institut indique le samedi 21 novembre à 14h30, au Fablab. La publication de l''association indique « dès 8h30 ». Le planning retient 14h30. Trois temps : création et montage vidéo, art oratoire, Social Media Design avec Canva. Fin non publiée ; la médiathèque ferme à 18h ce samedi.',
 '2026-11-21 14:30:00+00', '2026-11-21 18:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Deux horaires publiés : 14h30 (programme IFT) et dès 8h30 (JNC).', '', '', true),
('e2000000-0000-4000-8000-000000000006', 'c1000000-0000-4000-8000-00000000000a',
 'Notion : initiation pratique',
 'Notes, bases de données et tableaux de bord.',
 'Mercredi 25 novembre 2026, 14h30, Fablab. Programme Novembre Numérique. L''animateur n''est pas nommé sur la page. Heure de fin non publiée ; fin de planning à 17h.',
 '2026-11-25 14:30:00+00', '2026-11-25 17:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000007', 'c1000000-0000-4000-8000-00000000000a',
 'TOGO GAMES Week 2026',
 'Festival gaming et esport, Novembre Numérique et Instant Togo.',
 'Le programme Nov-Déc indique 8h. Le programme Instant Togo indique 9h–12h. Le planning couvre 8h–12h. La salle n''est pas précisée.',
 '2026-11-28 08:00:00+00', '2026-11-28 12:00:00+00',
 'Institut français du Togo', 'done', 0, 0,
 'Deux débuts publiés : 8h et 9h.', '', '', true),
('e2000000-0000-4000-8000-000000000008', 'c1000000-0000-4000-8000-000000000002',
 'Journée de l''intelligence artificielle',
 'Atelier IA de l''Association des Jeunes Nocodeurs, à l''Institut.',
 'Le programme Nov-Déc 2026 place la journée le samedi 28 novembre à 14h30, au Fablab. La page événement indique aussi le lundi 16 novembre, 8h–18h. Le planning retient le samedi, jour d''ouverture. Thèmes cités : visuels, vidéos, Vibe Coding, sites assistés, cybersécurité. Fin non publiée ; la médiathèque ferme à 18h.',
 '2026-11-28 14:30:00+00', '2026-11-28 18:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Deux dates publiées : 16 novembre (page) et 28 novembre 14h30 (programme).', '', '', true),
('e2000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-00000000000a',
 'Mektoub',
 'Danse, Festival Instant Togo. Hors horaires d''accueil.',
 'Vendredi 4 décembre 2026, 19h, Auditorium de l''IFT. Programme Instant Togo 2026. Heure de fin non publiée ; fin indicative 20h30 pour le planning.',
 '2026-12-04 19:00:00+00', '2026-12-04 20:30:00+00',
 'Auditorium / Micro-Folie, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-00000000000a', 'c1000000-0000-4000-8000-00000000000a',
 'Senzaa',
 'Musique, Festival Instant Togo. Hors horaires d''accueil.',
 'Vendredi 4 décembre 2026, 20h, Magic Mirrors. Heure de fin non publiée ; fin indicative 21h30.',
 '2026-12-04 20:00:00+00', '2026-12-04 21:30:00+00',
 'Magic Mirrors, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-00000000000b', 'c1000000-0000-4000-8000-000000000003',
 'Design for Kids 2',
 'Initiation des enfants au design, à la médiathèque jeunesse.',
 'Samedi 5 décembre 2026, 9h. Co-organisé par Friends of Figma, Lomé, l''Association des Jeunes Nocodeurs et l''Institut. Salle de la Médiathèque jeunesse. Heure de fin non publiée ; fin indicative 11h. Distinct de l''atelier du 14 novembre.',
 '2026-12-05 09:00:00+00', '2026-12-05 11:00:00+00',
 'Médiathèque / Fablab, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-00000000000c', 'c1000000-0000-4000-8000-000000000009',
 'Compétition Minecraft Education, 2e édition',
 'Six lycées du Grand Lomé. IFT et TIDD.',
 'Dans le cadre de Novembre Numérique 2026 et d''Instant Togo. Le programme Instant Togo indique 9h–12h. Le programme Nov-Déc et une page indiquent 15h, à l''auditorium. Le planning retient 9h–12h à l''auditorium et signale l''autre horaire.',
 '2026-12-05 09:00:00+00', '2026-12-05 12:00:00+00',
 'Auditorium / Micro-Folie, Institut français du Togo', 'done', 0, 0,
 'Deux horaires publiés : 9h–12h et 15h.', '', '', true),
('e2000000-0000-4000-8000-00000000000d', 'c1000000-0000-4000-8000-00000000000a',
 'Gbemiton',
 'Danse, Festival Instant Togo. Hors horaires d''accueil.',
 'Mercredi 9 décembre 2026, 19h, Scène Jimi Hope. Heure de fin non publiée ; fin indicative 20h30.',
 '2026-12-09 19:00:00+00', '2026-12-09 20:30:00+00',
 'Scène Jimi Hope, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-00000000000e', 'c1000000-0000-4000-8000-00000000000a',
 'Parole aux femmes',
 'Théâtre, Festival Instant Togo. Hors horaires d''accueil.',
 'Vendredi 11 décembre 2026, 19h, Auditorium de l''IFT. Heure de fin non publiée ; fin indicative 20h30.',
 '2026-12-11 19:00:00+00', '2026-12-11 20:30:00+00',
 'Auditorium / Micro-Folie, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-00000000000f', 'c1000000-0000-4000-8000-00000000000a',
 'Etuk Ubong et OPA',
 'Musique, Festival Instant Togo. Hors horaires d''accueil.',
 'Vendredi 11 décembre 2026, 20h, Scène Jimi Hope. Heure de fin non publiée ; fin indicative 21h30.',
 '2026-12-11 20:00:00+00', '2026-12-11 21:30:00+00',
 'Scène Jimi Hope, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000010', 'c1000000-0000-4000-8000-00000000000a',
 'Circus Baobab',
 'Cirque, Festival Instant Togo. Hors horaires d''accueil.',
 'Samedi 12 décembre 2026, 20h, Magic Mirrors. Programme Instant Togo 2026. Heure de fin non publiée ; fin indicative 21h30.',
 '2026-12-12 20:00:00+00', '2026-12-12 21:30:00+00',
 'Magic Mirrors, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000011', 'c1000000-0000-4000-8000-000000000001',
 'Tech Meetup #6 × Notion Fest',
 'Innover avec l''intelligence artificielle, avec Notion Togo.',
 'Samedi 19 décembre 2026. Luma et les publications indiquent 8h–17h GMT. La page de l''Institut indique 15h. Le planning retient la journée 8h–17h. Au programme publié : IA et outils, programmation, créativité, networking. Ateliers cités : vibe coding, CRM, agents et automatisations. Hackathon de l''Institut sur la documentation et l''archivage de ses événements, finalistes présentés ce jour-là. Inscription gratuite. Partenaire cité : MyStaff. Co-organisé par Les Pros De La Tech et Notion Togo.',
 '2026-12-19 08:00:00+00', '2026-12-19 17:00:00+00',
 'Institut français du Togo', 'planned', 0, 0,
 'Deux horaires publiés : 8h–17h et 15h. La pause d''accueil 13h–14h30 reste celle du guichet.', '', '', true),
('e2000000-0000-4000-8000-000000000012', 'c1000000-0000-4000-8000-000000000009',
 'Compétition Minecraft Education 2025',
 'Cinq écoles du Grand Lomé. IFT et TIDD.',
 'Samedi 15 novembre 2025, 8h30, Auditorium. Novembre Numérique 2025, thème « Construire des villes africaines durables à l''ère des nouvelles technologies ». Heure de fin non publiée ; fin indicative 12h.',
 '2025-11-15 08:30:00+00', '2025-11-15 12:00:00+00',
 'Auditorium / Micro-Folie, Institut français du Togo', 'done', 0, 0,
 'Heure de fin non publiée.', '', '', true),
('e2000000-0000-4000-8000-000000000013', 'c1000000-0000-4000-8000-00000000000a',
 'LOSL-CON 2025',
 'Conférence tech, open source, Linux et cybersécurité.',
 'Samedi 22 novembre 2025, Auditorium. Conférence 8h30–12h, atelier 14h–17h. Novembre Numérique 2025.',
 '2025-11-22 08:30:00+00', '2025-11-22 17:00:00+00',
 'Auditorium / Micro-Folie, Institut français du Togo', 'done', 0, 0,
 'La journée publiée comprend une conférence le matin et un atelier l''après-midi.', '', '', true);

update conventions set
  title = 'Exemple de suivi — salles',
  summary = 'Document fictif de démonstration, rattaché à Les Pros De La Tech. Ce n''est pas une convention publiée.',
  document_text = 'Document fictif de Hubi, pour montrer un suivi d''échéance. Aucune convention signée n''est recopiée. Communauté affichée : Les Pros De La Tech. Échéance d''exemple : 1er février 2027.'
where id = 'v1000000-0000-4000-8000-000000000001';

update conventions set
  community_id = 'c1000000-0000-4000-8000-000000000002',
  title = 'Exemple de suivi — échéance proche',
  summary = 'Document fictif de démonstration, rattaché à l''Association des Jeunes Nocodeurs. Ce n''est pas une convention publiée.',
  document_text = 'Document fictif de Hubi. Communauté affichée : Association des Jeunes Nocodeurs. Échéance d''exemple : 20 janvier 2027.'
where id = 'v1000000-0000-4000-8000-000000000002';

update conventions set
  community_id = 'c1000000-0000-4000-8000-000000000005',
  title = 'Exemple de suivi — échéance passée',
  summary = 'Document fictif de démonstration, rattaché à Cursor Togo. L''échéance d''exemple est déjà passée.',
  document_text = 'Document fictif de Hubi. Communauté affichée : Cursor Togo. Échéance d''exemple : 1er novembre 2026.'
where id = 'v1000000-0000-4000-8000-000000000003';

update conventions set
  community_id = 'c1000000-0000-4000-8000-000000000004',
  title = 'Exemple de suivi — Notion Togo',
  summary = 'Document fictif de démonstration, rattaché à Notion Togo. Ce n''est pas une convention publiée.',
  document_text = 'Document fictif de Hubi. Communauté affichée : Notion Togo. Échéance d''exemple : 1er juin 2027.'
where id = 'v1000000-0000-4000-8000-000000000004';

update conventions set
  community_id = 'c1000000-0000-4000-8000-000000000008',
  title = 'Exemple de suivi — DaCoT',
  summary = 'Document fictif de démonstration, rattaché à Data Community Togo. Échéance d''exemple très proche.',
  document_text = 'Document fictif de Hubi. Communauté affichée : Data Community Togo (DaCoT). Échéance d''exemple : 5 janvier 2027.'
where id = 'v1000000-0000-4000-8000-000000000005';

update conventions set
  community_id = 'c1000000-0000-4000-8000-000000000003',
  title = 'Exemple de suivi — Friends of Figma',
  summary = 'Document fictif de démonstration, rattaché à Friends of Figma, Lomé. Ce n''est pas une convention publiée.',
  document_text = 'Document fictif de Hubi. Communauté affichée : Friends of Figma, Lomé. Échéance d''exemple : 10 avril 2027.'
where id = 'v1000000-0000-4000-8000-000000000006';
