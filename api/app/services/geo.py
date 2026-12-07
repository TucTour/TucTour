import math


def distance_km(a_lat: float, a_lng: float, b_lat: float, b_lng: float) -> float:
    """Great-circle distance in km (haversine)."""
    rad = math.radians
    h = (
        math.sin(rad(b_lat - a_lat) / 2) ** 2
        + math.cos(rad(a_lat)) * math.cos(rad(b_lat)) * math.sin(rad(b_lng - a_lng) / 2) ** 2
    )
    return 12742 * math.asin(math.sqrt(h))
