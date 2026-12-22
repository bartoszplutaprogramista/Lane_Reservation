CREATE DATABASE IF NOT EXISTS lane_reservation
  CHARACTER SET utf8mb4 COLLATE utf8mb4_polish_ci;

USE lane_reservation;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reservations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  res_date      DATE NOT NULL,
  lane          TINYINT NOT NULL,
  start_minutes SMALLINT NOT NULL,
  end_minutes   SMALLINT NOT NULL,
  name          VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Jeden wiersz na każde zajęte 10 minut toru.
-- Klucz główny sprawia, że baza nie przyjmie dwóch nakładających się rezerwacji,
-- nawet gdy dwie osoby klikną w tym samym momencie.
CREATE TABLE IF NOT EXISTS reservation_slots (
  res_date       DATE NOT NULL,
  lane           TINYINT NOT NULL,
  slot_minutes   SMALLINT NOT NULL,
  reservation_id INT NOT NULL,
  PRIMARY KEY (res_date, lane, slot_minutes),
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
);
