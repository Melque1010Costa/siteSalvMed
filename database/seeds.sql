USE salvmed;

DELETE FROM appointments;
DELETE FROM doctors;
DELETE FROM users;
DELETE FROM specialties;
ALTER TABLE specialties AUTO_INCREMENT = 1;

INSERT INTO specialties (name, description, image_url) VALUES
('Cardiologia', 'Cuidado especializado para o seu coração. Check-ups completos.', 'https://placehold.co/300x200/006400/FFF?text=Cardiologia'),
('Pediatria', 'Acompanhamento do desenvolvimento infantil e vacinação.', 'https://placehold.co/300x200/32CD32/FFF?text=Pediatria'),
('Ginecologia', 'Saúde da mulher, preventivos e pré-natal.', 'https://placehold.co/300x200/FFD700/333?text=Ginecologia'),
('Ortopedia', 'Tratamento de ossos, músculos e articulações.', 'https://placehold.co/300x200/006400/FFF?text=Ortopedia'),
('Dermatologia', 'Cuidados com pele, cabelos e unhas.', 'https://placehold.co/300x200/32CD32/FFF?text=Dermatologia'),
('Nutrição', 'Planos alimentares personalizados.', 'https://placehold.co/300x200/FFD700/333?text=Nutricao'),
('Psiquiatria', 'Apoio para saúde mental e bem-estar.', 'https://placehold.co/300x200/006400/FFF?text=Psiquiatria'),
('Clínica Geral', 'Atendimento primário e diagnósticos.', 'https://placehold.co/300x200/32CD32/FFF?text=Clinica+Geral');
