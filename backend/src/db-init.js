const db = require('./config/db');
const fs = require('fs');
const path = require('path');

async function executeQuery(query) {
  try {
    const connection = await db.getConnection();
    await connection.query(query);
    connection.release();
    console.log('Query executed successfully');
    return true;
  } catch (error) {
    console.error('Error executing query:', error.message);
    return false;
  }
}

async function initializeDatabase() {
  console.log('Starting database initialization...');

  // Read SQL file content
  const sqlFilePath = path.join(__dirname, 'models', 'database-schema.sql');
  
  try {
    if (!fs.existsSync(sqlFilePath)) {
      console.error(`SQL file not found at ${sqlFilePath}`);
      return;
    }

    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // Split SQL content by statements
    const statements = sqlContent
      .split(';')
      .filter(statement => statement.trim() !== '')
      .map(statement => statement.trim() + ';');
    
    console.log(`Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      const success = await executeQuery(statements[i]);
      if (!success) {
        console.error(`Failed to execute statement ${i + 1}`);
      }
    }
    
    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Error initializing database:', error.message);
  }
}

// Run the initialization
initializeDatabase()
  .then(() => {
    console.log('Database setup complete. Exiting...');
    process.exit(0);
  })
  .catch(error => {
    console.error('Error in database setup:', error);
    process.exit(1);
  }); 