from sqlalchemy.orm import Session
from datetime import datetime
from models import DataMarketplace
from schemas import DataMarketplaceCreate


def get_datamarketplace_items(db: Session, skip: int = 0, limit: int = 100):
    return db.query(DataMarketplace).offset(skip).limit(limit).all()


def insert_bulk(db: Session, items: list[DataMarketplaceCreate]):
    records = []
    now = datetime.now()

    for item in items:
        records.append(
            DataMarketplace(
                id=item.id,
                title=item.title,
                provider=item.provider,
                category=item.category,
                description=item.description,
                rating=item.rating,
                reviews=item.reviews,
                data_quality_score=item.data_quality_score,
                data_source=item.data_source,
                refresh_frequency=item.refresh_frequency,
                owner=item.owner,
                type_of_data=item.type_of_data,
                link_to_data=item.link_to_data,
                schema=item.schema,
                created_at=now,
                last_refreshed=now
            )
        )

    db.bulk_save_objects(records)
    db.commit()
    return len(records)


def delete_datamarketplace_item(db: Session, item_id: int):
    item = db.query(DataMarketplace).filter(DataMarketplace.id == item_id).first()
    if item:
        db.delete(item)
        db.commit()
        return True
    return False

def get_datamarketplace_item(db: Session, item_id: int):
    return db.query(DataMarketplace).filter(DataMarketplace.id == item_id).first()
