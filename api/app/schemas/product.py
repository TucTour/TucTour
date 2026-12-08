from app.schemas.destination import Wire


class ProductOut(Wire):
    term: str
    why: str
    url: str


class ProductsOut(Wire):
    affiliate: bool  # the links carry an affiliate id, so the page must say so
    products: list[ProductOut]
