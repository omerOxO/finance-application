"""Fixed-seed synthetic transaction generator for ML model training."""

from __future__ import annotations

import random
from typing import List, Tuple

CATEGORY_TEMPLATES: dict[str, list[str]] = {
    "Groceries": [
        "Whole Foods Market",
        "Trader Joe's",
        "Kroger Supermarket",
        "Aldi Grocery",
        "Safeway Store",
        "Costco Wholesale",
        "Fresh Market Produce",
    ],
    "Dining": [
        "Starbucks Coffee",
        "Chipotle Mexican Grill",
        "McDonald's Restaurant",
        "Panera Bread",
        "Local Pizza Kitchen",
        "Sushi Express",
        "Blue Bottle Cafe",
    ],
    "Transport": [
        "Uber Trip",
        "Lyft Ride",
        "Shell Gas Station",
        "Chevron Fuel",
        "Metro Transit Pass",
        "City Parking Garage",
        "Delta Airlines",
    ],
    "Utilities": [
        "Pacific Gas & Electric",
        "City Water Utility",
        "Comcast Xfinity Internet",
        "Verizon Wireless",
        "AT&T Fiber",
        "Municipal Trash Service",
    ],
    "Entertainment": [
        "Netflix Subscription",
        "Spotify Premium",
        "AMC Movie Theater",
        "Steam Games",
        "Apple Music",
        "PlayStation Store",
    ],
    "Shopping": [
        "Amazon Marketplace",
        "Target Store",
        "Walmart Supercenter",
        "Best Buy Electronics",
        "Nike Online",
        "Home Depot",
    ],
    "Healthcare": [
        "CVS Pharmacy",
        "Walgreens Drugstore",
        "City Medical Clinic",
        "Dental Care Associates",
        "Vision Optical",
    ],
    "Housing": [
        "Oakwood Apartments Rent",
        "Property Management HOA",
        "Mortgage Payment",
        "Home Insurance Premium",
    ],
    "Income": [
        "Direct Deposit Payroll",
        "Acme Corp Salary",
        "Freelance Client Payment",
        "Dividend Payout",
    ],
}


def generate_synthetic_transactions(
    samples_per_category: int = 40,
    seed: int = 42,
) -> Tuple[List[str], List[str]]:
    """Generate deterministic (texts, labels) pairs for categorization training."""
    rng = random.Random(seed)
    texts: List[str] = []
    labels: List[str] = []

    suffixes = ["", " #104", " Online", " POS", " Payment", " Store", " Monthly"]
    for category, merchants in CATEGORY_TEMPLATES.items():
        for _ in range(samples_per_category):
            merchant = rng.choice(merchants)
            suffix = rng.choice(suffixes)
            texts.append(f"{merchant}{suffix}".strip())
            labels.append(category)

    return texts, labels
