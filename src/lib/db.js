import { Pool } from "pg";


const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "crypt_bd",
  password: "Crizz2004",
  port: 5433,  
});

export default pool;
