-- Puzzles joins the library (7 Dec 2026): add it to the site health check, between Split and Gillefeeling.
insert into ops.checks (id, grp, app, label, url, kind, sort) values
 ('site:puzzles','app','puzzles','Puzzles','https://puzzles.ellenial.app/','site',105)
on conflict (id) do nothing;
