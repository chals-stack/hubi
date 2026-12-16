insert into communities (id, name, slug, summary, description, domains, status, neighborhood, audience, is_public) values
('c1000000-0000-4000-8000-000000000001', 'TogoDev Community', 'togodev',
 'Ateliers pratiques de développement, souvent à l''Institut.',
 'TogoDev rassemble des personnes qui apprennent le développement web et mobile. Les séances sont concrètes : on code, on relit, on repart avec un dépôt. L''Institut français du Togo prête une salle et aide à annoncer les sessions.',
 array['Web','Mobile'], 'active', 'Kodjoviakopé', 'Étudiants et personnes en reconversion', true),
('c1000000-0000-4000-8000-000000000002', 'Women Techmakers Lomé', 'women-techmakers-lome',
 'Rencontres pour rendre le numérique plus accueillant.',
 'Le chapitre loméen de Women Techmakers organise des rencontres, du mentorat et des ateliers ouverts. L''accent est mis sur les femmes et les personnes qui débutent, sans prérequis technique lourd.',
 array['Inclusion','Numérique'], 'active', 'Hédzranawoé', 'Femmes et débutantes du numérique', true),
('c1000000-0000-4000-8000-000000000003', 'Lomé.js', 'lome-js',
 'Meetup JavaScript, une fois par mois.',
 'Lomé.js est le rendez-vous local autour de JavaScript. Une démo courte, une question de la salle, puis un temps d''échange. Le public mélange étudiants, salariés et indépendants.',
 array['JavaScript','Web'], 'active', 'Adidogomé', 'Développeuses et développeurs web', true),
('c1000000-0000-4000-8000-000000000004', 'AgriTech Togo', 'agritech-togo',
 'Données et outils simples pour l''agriculture.',
 'AgriTech Togo fait le lien entre équipes techniques et coopératives. Les ateliers montrent comment suivre une récolte, un stock ou une météo utile, sans outil compliqué.',
 array['Agritech','Data'], 'active', 'Agoè', 'Jeunes ruraux et étudiants en agronomie', true),
('c1000000-0000-4000-8000-000000000005', 'CyberLomé', 'cyberlome',
 'Sensibilisation à la sécurité des comptes et des données.',
 'CyberLomé propose des initiations courtes : mots de passe, hameçonnage, sauvegardes. La communauté est en pause d''organisation, mais l''historique des ateliers reste utile pour le bilan.',
 array['Cybersécurité'], 'pause', 'Tokoin', 'Grand public et associations', true),
('c1000000-0000-4000-8000-000000000006', 'DataLomé', 'datalome',
 'Ateliers data et intelligence artificielle, niveau débutant.',
 'DataLomé explique les données avec des exemples togolais : transports, santé communautaire, agriculture. Le forum de janvier est préparé avec l''Institut.',
 array['Data','IA'], 'active', 'Campus UL', 'Étudiants et agents publics', true),
('c1000000-0000-4000-8000-000000000007', 'Designers du Golfe', 'designers-du-golfe',
 'Pratique du design d''interface, portfolios et critiques bienveillantes.',
 'Le collectif aide à présenter un travail clair : un écran, un texte, un parcours. Les séances sont ouvertes aux personnes qui ne viennent pas d''une école de design.',
 array['Design','UX'], 'active', 'Bè', 'Designers juniors et autodidactes', true),
('c1000000-0000-4000-8000-000000000008', 'Club Robotique UL', 'club-robotique-ul',
 'Robotique éducative avec des lycées partenaires.',
 'Le club de l''Université de Lomé anime des ateliers pour les lycées : capteurs, moteurs, et un petit défi à résoudre en équipe. Presque tout le public a moins de 25 ans.',
 array['Robotique','Éducation'], 'active', 'Campus UL', 'Lycéens et étudiants', true),
('c1000000-0000-4000-8000-000000000009', 'Open Source Togo', 'open-source-togo',
 'Groupe historique autour du logiciel libre. Activité en archive.',
 'Open Source Togo a porté des install-parties et des traductions. Le groupe ne programme plus de rencontre régulière en 2026. La fiche est conservée pour l''historique.',
 array['Logiciel libre'], 'archive', 'Nyékonakpoè', 'Bénévoles du logiciel libre', true),
('c1000000-0000-4000-8000-00000000000a', 'Jeunes Pousses Lomé', 'jeunes-pousses-lome',
 'Entraide pour les premiers pas d''un projet.',
 'Jeunes Pousses accueille des personnes qui ont une idée de service et veulent la raconter simplement, trouver un associé ou préparer une démo de cinq minutes.',
 array['Entrepreneuriat'], 'active', 'Centre-ville', 'Porteurs de projet juniors', true);

insert into referents (id, community_id, full_name, role_title, phone, email, consent, consent_at, consent_text) values
('r1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001', 'Kodjo Afanou', 'Référent', '+228 90 00 00 01', 'kodjo.afanou@example.com', true, '2026-02-02 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000002', 'Afi Dossou', 'Référente', '+228 90 00 00 02', 'afi.dossou@example.com', true, '2026-03-16 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-000000000003', 'Selom Agbeko', 'Référent', '+228 90 00 00 03', 'selom.agbeko@example.com', true, '2026-01-11 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000004', 'c1000000-0000-4000-8000-000000000004', 'Yao Kponton', 'Référent', '+228 90 00 00 04', 'yao.kponton@example.com', true, '2026-06-02 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000005', 'c1000000-0000-4000-8000-000000000005', 'Kossi Abalo', 'Référent', '+228 90 00 00 05', 'kossi.abalo@example.com', true, '2025-11-02 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000006', 'c1000000-0000-4000-8000-000000000006', 'Essi Gaba', 'Référente', '+228 90 00 00 06', 'essi.gaba@example.com', true, '2026-04-04 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000007', 'c1000000-0000-4000-8000-000000000007', 'Merveille Akakpo', 'Référente', '+228 90 00 00 07', 'merveille.akakpo@example.com', true, '2026-05-05 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000008', 'c1000000-0000-4000-8000-000000000008', 'Edem Kuevi', 'Référent', '+228 90 00 00 08', 'edem.kuevi@example.com', true, '2026-09-02 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-000000000009', 'Farida Bawa', 'Référente', null, 'farida.bawa@example.com', true, '2024-09-01 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.'),
('r1000000-0000-4000-8000-00000000000a', 'c1000000-0000-4000-8000-00000000000a', 'Ibrahim Salifou', 'Référent', '+228 90 00 00 10', 'ibrahim.salifou@example.com', true, '2026-07-07 10:00:00+00', 'Accord pour enregistrer le nom, la fonction et un contact, pour le suivi du partenariat avec l''Institut.');

insert into events (id, community_id, title, summary, description, starts_at, ends_at, location, status, attendance_count, youth_count, notes, report, report_source, is_public) values
('e1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001',
 'Atelier Git et GitHub',
 'Premiers pas : dépôt, commit, et travail à deux.',
 'Une après-midi pour comprendre un dépôt, faire un commit propre et ouvrir une petite revue. Les personnes repartent avec un compte et un exercice fini.',
 '2026-09-12 14:00:00+00', '2026-09-12 17:00:00+00', 'Institut français du Togo, salle 1', 'done', 42, 28,
 'Salle pleine. Quelques personnes sans ordinateur ont suivi en binôme.',
 'Objectif : rendre Git utilisable sans jargon. Déroulé : démo de 25 minutes, puis exercice guidé. 42 personnes, dont 28 de moins de 25 ans. Point clé : le binôme a débloqué celles et ceux sans machine. Suite : un atelier React en décembre, au même endroit.',
 'demo', true),
('e1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000002',
 'Rencontre Women Techmakers',
 'Témoignages courts et table mentorat.',
 'Trois parcours de 10 minutes, puis des tables pour poser une question concrète : stage, portfolio, ou retour après une pause.',
 '2026-10-03 15:00:00+00', '2026-10-03 18:00:00+00', 'Institut français du Togo, auditorium', 'done', 56, 40,
 'Prévoir plus de chaises au fond. Le micro de la salle a suffi.',
 'Objectif : donner des repères et un contact, pas une conférence longue. 56 personnes, 40 jeunes. Les tables mentorat ont été le moment le plus demandé. Suite : garder le format court et ouvrir une inscription plus tôt.',
 'demo', true),
('e1000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-000000000005',
 'Initiation à la cybersécurité',
 'Mots de passe, hameçonnage, copies de sauvegarde.',
 'Atelier grand public, sans prérequis. Chaque personne repart avec une checklist d''une page.',
 '2026-10-18 09:00:00+00', '2026-10-18 13:00:00+00', 'Institut français du Togo, salle informatique', 'done', 31, 22,
 'Les exemples locaux d''hameçonnage ont bien fonctionné.',
 'Objectif : des gestes simples, applicables le jour même. 31 personnes, 22 jeunes. Point clé : montrer un faux message plutôt qu''une liste de règles. Suite : une clinic plus courte en janvier, ciblée sur les comptes.',
 'demo', true),
('e1000000-0000-4000-8000-000000000004', 'c1000000-0000-4000-8000-000000000004',
 'Hackathon data agricole',
 'Une journée pour suivre une récolte avec un tableau clair.',
 'Équipes mixtes : agronomie et numérique. Le livrable était un tableau et trois indicateurs, pas une application complète.',
 '2026-11-07 09:00:00+00', '2026-11-07 17:00:00+00', 'Institut français du Togo, hall', 'done', 64, 48,
 'Prévoir de l''eau et une pause plus longue l''après-midi.',
 'Objectif : un outil qu''une coopérative peut tenir à jour. 64 personnes, 48 jeunes. Quatre équipes ont présenté un tableau utilisable. Suite : reprendre deux de ces tableaux dans l''atelier de janvier.',
 'demo', true),
('e1000000-0000-4000-8000-000000000005', 'c1000000-0000-4000-8000-000000000007',
 'Portfolio day',
 'Critique bienveillante d''une page de portfolio.',
 'Chaque personne apporte un écran. Le groupe dit ce qui est clair, et une seule chose à changer.',
 '2026-11-21 14:00:00+00', '2026-11-21 17:00:00+00', 'Institut français du Togo, salle 2', 'done', 27, 19,
 'Le format « une seule amélioration » a évité les retours trop longs.',
 'Objectif : aider à montrer son travail sans le noyer. 27 personnes, 19 jeunes. Suite : un design sprint en février, sur un service public simple.',
 'demo', true),
('e1000000-0000-4000-8000-000000000006', 'c1000000-0000-4000-8000-000000000003',
 'Meetup Lomé.js n°18',
 'Deux démos courtes et un temps de questions.',
 'Sujets : formulaires accessibles, et un retour d''expérience sur un petit outil interne.',
 '2026-12-05 15:00:00+00', '2026-12-05 18:00:00+00', 'Institut français du Togo, salle 1', 'done', 38, 24,
 'La démo accessibilité a donné envie d''un atelier dédié.',
 'Objectif : partager deux retours concrets, puis laisser la salle parler. 38 personnes, 24 jeunes. Suite : proposer un atelier accessibilité au premier trimestre.',
 'demo', true),
('e1000000-0000-4000-8000-000000000007', 'c1000000-0000-4000-8000-000000000008',
 'Atelier robotique pour lycées',
 'Un défi capteur, en équipes de quatre.',
 'Les lycées partenaires viennent avec leurs élèves. Le matériel reste à l''Institut entre deux séances.',
 '2026-12-08 10:00:00+00', '2026-12-08 12:30:00+00', 'Institut français du Togo, cour couverte', 'done', 45, 45,
 'Tout le public était lycéen. Prévoir un bac de plus pour les câbles.',
 'Objectif : faire réussir un petit défi en moins de deux heures. 45 jeunes. Toutes les équipes ont fait bouger le capteur. Suite : une séance de reprise en février, mêmes établissements.',
 'demo', true),
('e1000000-0000-4000-8000-000000000008', 'c1000000-0000-4000-8000-000000000001',
 'Atelier React pour débutants',
 'Une interface simple, expliquée pas à pas.',
 'Public visé : les personnes qui ont suivi l''atelier Git, et toute personne à l''aise avec un éditeur de texte. On construit une liste de tâches, puis on en parle.',
 '2026-12-18 15:00:00+00', '2026-12-18 18:00:00+00', 'Institut français du Togo, salle polyvalente', 'planned', 0, 0,
 '', '', '', true),
('e1000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-000000000006',
 'Forum des communautés tech',
 'Une journée pour se présenter et croiser les programmes.',
 'Chaque communauté a dix minutes. L''après-midi sert à recaler les demandes de salles et les prochaines conventions.',
 '2027-01-09 09:00:00+00', '2027-01-09 16:00:00+00', 'Institut français du Togo, auditorium', 'planned', 0, 0,
 '', '', '', true),
('e1000000-0000-4000-8000-00000000000a', 'c1000000-0000-4000-8000-000000000005',
 'Clinic sécurité des comptes',
 'Une heure pour sécuriser un compte, accompagné.',
 'Format court, sur inscription. On traite les comptes utilisés par les associations, pas les serveurs.',
 '2027-01-16 15:00:00+00', '2027-01-16 18:00:00+00', 'Institut français du Togo, salle informatique', 'planned', 0, 0,
 '', '', '', true),
('e1000000-0000-4000-8000-00000000000b', 'c1000000-0000-4000-8000-000000000004',
 'Data pour l''agriculture',
 'Reprendre deux tableaux issus du hackathon.',
 'Séance de suivi avec les équipes qui veulent tenir leur indicateur après le hackathon.',
 '2027-01-24 09:00:00+00', '2027-01-24 13:00:00+00', 'Institut français du Togo, salle 2', 'planned', 0, 0,
 '', '', '', true),
('e1000000-0000-4000-8000-00000000000c', 'c1000000-0000-4000-8000-000000000007',
 'Design sprint service public',
 'Clarifier un parcours en une après-midi.',
 'On part d''un formulaire réel, trop long, et on en propose une version plus courte. Pas de maquette décorative.',
 '2027-02-06 14:00:00+00', '2027-02-06 17:00:00+00', 'Institut français du Togo, salle 2', 'planned', 0, 0,
 '', '', '', true);

insert into registrations (id, event_id, display_name, consent, consent_at, source, status) values
('g1000000-0000-4000-8000-000000000001', 'e1000000-0000-4000-8000-000000000008', 'Akoua', true, '2026-12-10 09:00:00+00', 'hubi', 'registered'),
('g1000000-0000-4000-8000-000000000002', 'e1000000-0000-4000-8000-000000000008', 'Komla', true, '2026-12-11 09:00:00+00', 'hubi', 'registered'),
('g1000000-0000-4000-8000-000000000003', 'e1000000-0000-4000-8000-000000000008', 'Ayoko', true, '2026-12-12 09:00:00+00', 'whatsapp', 'registered'),
('g1000000-0000-4000-8000-000000000004', 'e1000000-0000-4000-8000-000000000009', 'Ruben', true, '2026-12-13 09:00:00+00', 'hubi', 'registered');

insert into conventions (id, community_id, title, reference_code, signed_on, starts_on, expires_on, summary, document_name, document_text, alert_days) values
('v1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001',
 'Mise à disposition de salles', 'IFT-2026-014', '2026-02-01', '2026-02-01', '2027-02-01',
 'TogoDev peut réserver une salle de l''Institut pour des ateliers annoncés à l''avance. Pas d''usage commercial.',
 'IFT-2026-014.txt',
 $doc$Convention de démonstration IFT-2026-014.
Parties : Institut français du Togo et TogoDev Community.
Objet : mise à disposition de salles pour des ateliers numériques ouverts.
Durée : du 1er février 2026 au 1er février 2027.
La communauté transmet une liste de présences chiffrée après chaque séance.
Document fictif, pour le démonstrateur Hubi.$doc$, 45),
('v1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000002',
 'Accompagnement mentorat', 'IFT-2026-021', '2026-03-15', '2026-03-15', '2027-01-20',
 'Women Techmakers Lomé organise ses rencontres à l''Institut. Échéance proche : à renouveler en janvier.',
 'IFT-2026-021.txt',
 $doc$Convention de démonstration IFT-2026-021.
Parties : Institut français du Togo et Women Techmakers Lomé.
Objet : accueil des rencontres de mentorat.
Échéance : 20 janvier 2027.
Document fictif, pour le démonstrateur Hubi.$doc$, 45),
('v1000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-000000000005',
 'Ateliers de sensibilisation', 'IFT-2025-008', '2025-11-01', '2025-11-01', '2026-11-01',
 'Convention arrivée à échéance. La communauté est en pause : le renouvellement n''est pas encore relancé.',
 'IFT-2025-008.txt',
 $doc$Convention de démonstration IFT-2025-008.
Parties : Institut français du Togo et CyberLomé.
Objet : ateliers grand public sur la sécurité des comptes.
Échéance dépassée : 1er novembre 2026.
Document fictif, pour le démonstrateur Hubi.$doc$, 45),
('v1000000-0000-4000-8000-000000000004', 'c1000000-0000-4000-8000-000000000004',
 'Programme jeunesse rurale', 'IFT-2026-033', '2026-06-01', '2026-06-01', '2027-06-01',
 'AgriTech Togo mène un cycle d''ateliers avec des jeunes des coopératives partenaires.',
 'IFT-2026-033.txt',
 $doc$Convention de démonstration IFT-2026-033.
Parties : Institut français du Togo et AgriTech Togo.
Objet : cycle d''ateliers sur les données agricoles.
Durée : jusqu''au 1er juin 2027.
Document fictif, pour le démonstrateur Hubi.$doc$, 45),
('v1000000-0000-4000-8000-000000000005', 'c1000000-0000-4000-8000-000000000008',
 'Éducation et lycées', 'IFT-2026-041', '2026-09-01', '2026-09-01', '2027-01-05',
 'Le club robotique accueille des lycées à l''Institut. Échéance très proche.',
 'IFT-2026-041.txt',
 $doc$Convention de démonstration IFT-2026-041.
Parties : Institut français du Togo et Club Robotique UL.
Objet : ateliers robotiques pour les lycées partenaires.
Échéance : 5 janvier 2027.
Document fictif, pour le démonstrateur Hubi.$doc$, 45),
('v1000000-0000-4000-8000-000000000006', 'c1000000-0000-4000-8000-000000000003',
 'Meetup mensuel', 'IFT-2026-004', '2026-01-10', '2026-01-10', '2027-04-10',
 'Lomé.js dispose d''un créneau mensuel en fin de journée, sous réserve du calendrier de l''Institut.',
 'IFT-2026-004.txt',
 $doc$Convention de démonstration IFT-2026-004.
Parties : Institut français du Togo et Lomé.js.
Objet : meetup mensuel JavaScript.
Durée : jusqu''au 10 avril 2027.
Document fictif, pour le démonstrateur Hubi.$doc$, 45);

insert into audit_log (id, actor_id, actor_label, action, entity, entity_id, detail, created_at) values
('a1000000-0000-4000-8000-000000000001', null, 'Système', 'seed', 'registre', null, 'Jeu de démonstration chargé : communautés, événements et conventions fictifs de Lomé.', '2026-12-01 08:00:00+00'),
('a1000000-0000-4000-8000-000000000002', null, 'Système', 'convention.seed', 'convention', 'v1000000-0000-4000-8000-000000000003', 'Convention IFT-2025-008 marquée dans l''historique (échéance dépassée).', '2026-12-01 08:01:00+00');

insert into app_settings (key, value) values
('narrative', '');
