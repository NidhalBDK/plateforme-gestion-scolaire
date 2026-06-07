-- seed.sql — jeu de démonstration (appliqué par `supabase db reset`)
insert into public.dossiers
  (nom, prenom, date_naissance, lieu_naissance, email_personnel, telephone,
   adresse, code_postal, ville, agresso, oscar, numero_etudiant,
   campus, programme_source, programme_cible, statut, etape, etape_total,
   a_paye, total_payer, boursier_crous, montant_bourse, documents_liste, responsables)
values
  ('Girard','Dane','01/05/2002','Paris','dane.girard@gmail.com','+33 6 52 72 73 54',
   '74 Avenue Maurice Thorez','94200','Ivry','AG-1001','OC-2001','25000101',
   'Paris','SCOL_INTECH_S04_S','Programme Ingénieur 3ème Année','en_attente',2,8,
   0,5000,false,0,
   '{"enAttente":["Photo identité","Pièce identité recto"],"valide":[],"refuse":[]}'::jsonb,'[]'::jsonb),
  ('Martin','Sophie','15/03/2001','Lyon','sophie.martin@gmail.com','+33 6 11 22 33 44',
   '12 Rue de la Paix','75001','Paris','AG-1002','OC-2002','25000102',
   'Paris','SCOL_INTECH_S04_S','Programme Ingénieur 3ème Année','en_attente',3,8,
   500,5000,true,1200,
   '{"enAttente":["Photo identité"],"valide":["Pièce identité recto"],"refuse":[]}'::jsonb,'[]'::jsonb),
  ('Dupont','Lucas','22/07/2002','Bordeaux','lucas.dupont@outlook.com','+33 7 55 66 77 88',
   '3 Allée des Roses','75015','Paris','AG-1003','OC-2003','25000103',
   'Laval','SCOL_ESBA_2A_FISE','Programme Ingénieur 2ème Année','valide',8,8,
   5000,5000,true,800,
   '{"enAttente":[],"valide":["Photo identité","Pièce identité recto"],"refuse":[]}'::jsonb,'[]'::jsonb);
