from pydantic import BaseModel, ConfigDict
from datetime import date, datetime
from typing import Optional

def to_camel(snake_str: str) -> str:
    parts = snake_str.split('_')
    return parts[0] + ''.join(x.title() for x in parts[1:])

class DataMarketplaceBase(BaseModel):
    id: int
    title: Optional[str] = None
    provider: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    rating: Optional[float] = None
    reviews: Optional[int] = None
    data_quality_score: Optional[str] = None
    data_source: Optional[str] = None
    refresh_frequency: Optional[str] = None
    owner: Optional[str] = None
    type_of_data: Optional[str] = None
    link_to_data: Optional[str] = None
    data_schema: Optional[str] = None
    created_at: Optional[datetime] = None
    last_refreshed: Optional[datetime] = None
    team: Optional[str] = None
    reason: Optional[str] = None
    purpose: Optional[str] = None
    refresh_rate: Optional[str] = None
    request_comments: Optional[str] = None

    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )

# Schema for reading data
class DataMarketplace(DataMarketplaceBase):
    pass

# Schema for creating data (excludes auto-generated timestamps)
class DataMarketplaceCreate(BaseModel):
    id: int
    title: Optional[str] = None
    provider: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    rating: Optional[float] = None
    reviews: Optional[int] = None
    data_quality_score: Optional[str] = None
    data_source: Optional[str] = None
    refresh_frequency: Optional[str] = None
    owner: Optional[str] = None
    type_of_data: Optional[str] = None
    link_to_data: Optional[str] = None
    data_schema: Optional[str] = None
    team: Optional[str] = None
    reason: Optional[str] = None
    purpose: Optional[str] = None
    refresh_rate: Optional[str] = None
    request_comments: Optional[str] = None
    
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )
