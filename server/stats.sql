SELECT
  (SELECT count(*) FROM users) AS accounts,
  (SELECT count(*) FROM users WHERE created > (unixepoch() - 604800) * 1000) AS new_this_week,
  (SELECT count(*) FROM progress WHERE updated > (unixepoch() - 604800) * 1000) AS studied_this_week;
