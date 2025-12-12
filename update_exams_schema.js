const db = require('./config/database');

async function updateSchema() {
    try {
        console.log('Adding patient_id column to exams table...');

        // Check if column exists first to avoid error
        const [columns] = await db.query("SHOW COLUMNS FROM exams LIKE 'patient_id'");
        if (columns.length === 0) {
            await db.query("ALTER TABLE exams ADD COLUMN patient_id INT");
            console.log('Column patient_id added.');
        } else {
            console.log('Column patient_id already exists.');
        }

        // Add foreign key if not exists (simple check, might fail if constraint name differs but usually ok to try/catch)
        try {
            await db.query("ALTER TABLE exams ADD CONSTRAINT fk_exams_patient FOREIGN KEY (patient_id) REFERENCES users(id)");
            console.log('Foreign key added.');
        } catch (e) {
            if (e.code === 'ER_DUP_KEY' || e.message.includes('Duplicate')) {
                console.log('Foreign key already exists or duplicate.');
            } else {
                console.log('Note on FK:', e.message);
            }
        }

        console.log('Schema update complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
}

updateSchema();
