import time
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.exc import OperationalError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DB_URL = "mysql+pymysql://root:mysql@localhost:3306/aeidha"

engine = None
SessionLocal = None
Base = declarative_base()

def connect_to_db_with_retry():
    global engine, SessionLocal
    attempts = 10
    delay = 5  # seconds
    for i in range(attempts):
        try:
            engine = create_engine(DB_URL)
            # Try to establish a connection to verify it's up
            connection = engine.connect()
            connection.close()
            logger.info("Successfully connected to the database.")
            SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
            return
        except OperationalError as e:
            logger.warning(f"Database connection failed. Attempt {i + 1} of {attempts}. Retrying in {delay} seconds...")
            logger.error(f"Error: {e}")
            time.sleep(delay)
    logger.error("Could not connect to the database after several attempts.")
    exit(1) # Exit if cannot connect
