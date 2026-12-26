-- AI gắn cờ bài cộng đồng: null = chưa xét, rỗng = không có gì, có chữ = lý do cần xem.
alter table thangbinh.board_posts add column if not exists ai_flag text;
alter table thangbinh.community_notes add column if not exists ai_flag text;
