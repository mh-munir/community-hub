from sqlalchemy.orm import Session

from app.models import SiteContent
from app.schemas import HomepageContent


DEFAULT_HOMEPAGE_CONTENT = {
    "brand": {
        "logo_url": "/community-hub-logo.png",
        "logo_alt": "Community Hub",
    },
    "navigation": {
        "home": "Home",
        "activation": "Activation Plan",
        "how_it_works": "How It Works",
        "about": "About Us",
        "shop": "Our Shop",
        "login": "Log In",
        "signup": "Sign Up",
    },
    "hero": {
        "badge": "Welcome to Community Hub",
        "title_lead": "Let's do it,",
        "title_highlight": "Together we grow",
        "tagline": "Either I Win or I Learn — But I Never Give Up.",
        "primary_button": "Join Our Community",
        "secondary_button": "Learn More",
        "image_url": "/A Supportive Community Sticker Badge.png",
        "image_alt": "A diverse group sharing ideas and growing as a supportive community",
        "stats_labels": ["Total Users", "Active Users", "CHP"],
    },
    "benefits": {
        "eyebrow": "Built around people",
        "title": "A community for your next chapter.",
        "description": "A place to connect, learn, and take meaningful steps forward—together.",
        "items": [
            {
                "icon": "sprout",
                "title": "Room to Grow",
                "description": "Explore ways to learn, contribute, and grow through a shared community.",
            },
            {
                "icon": "users",
                "title": "Strong Community",
                "description": "Connect with people who share ideas and encourage one another.",
            },
            {
                "icon": "support",
                "title": "Peer Support",
                "description": "Share knowledge and encourage one another through shared learning.",
            },
            {
                "icon": "compass",
                "title": "Flexible Growth",
                "description": "Find a pace for participation that feels right for your goals.",
            },
        ],
    },
    "activation": {
        "eyebrow": "Activation Plan",
        "title_lead": "Our Activation",
        "title_highlight": "Plan",
        "description": "Review the activation plan details and pricing.",
        "highlights": [
            "Plan Overview",
            "Easy Activation Process",
            "24/7 Support",
        ],
        "price_label": "Activation Price",
        "price": "350.00",
        "note": "Choose products during registration, then submit your activation payment for review.",
        "product_badge": "Available Product",
        "product_button": "View Details",
    },
    "how_it_works": {
        "eyebrow": "How it works",
        "title": "Small steps. Shared progress.",
        "description": "A simple path for building connections and making steady progress.",
        "steps": [
            {
                "title": "Create Your Account",
                "description": "Start by joining the community when registration is available.",
            },
            {
                "title": "Share the Opportunity",
                "description": "Share what you learn and invite others to explore the community.",
            },
            {
                "title": "Grow Your Network",
                "description": "Build genuine connections through collaboration and shared ideas.",
            },
            {
                "title": "Achieve Your Goals",
                "description": "Keep learning and take progress one thoughtful step at a time.",
            },
        ],
    },
    "about": {
        "eyebrow": "Why choose us?",
        "title": "Your Growth, Our Priority.",
        "description": "Community Hub brings people, ideas, and positive initiatives together. We believe progress is stronger when people learn and move forward together.",
        "button_label": "Learn More",
        "reasons": [
            {
                "icon": "lock",
                "title": "A welcoming place",
                "description": "Find a community space designed around connection, shared learning, and positive initiatives.",
            },
            {
                "icon": "globe",
                "title": "Broader perspectives",
                "description": "Share ideas with people from different backgrounds and learn from one another.",
            },
            {
                "icon": "target",
                "title": "Growth at your pace",
                "description": "Set personal goals and take steady steps supported by community and learning.",
            },
        ],
    },
    "shop": {
        "eyebrow": "Our Shop",
        "title": "Explore Our Products",
        "description": "Browse the products currently available from our shop.",
    },
    "footer": {
        "description": "Connect, care, and create a better future—together.",
        "social_note": "Social media links haven’t been configured yet.",
        "quick_links_heading": "Quick Links",
        "programme_heading": "Our Programme",
        "programme_name": "CHP",
        "programme_description": "(Community Hub Partner)",
        "programme_secondary_name": "Co-Founder",
        "copyright_text": "Community Hub. All rights reserved.",
        "tagline": "Good things start when we come together.",
    },
}


def initialize_homepage_content(db: Session) -> None:
    if db.get(SiteContent, 1) is not None:
        return

    content = HomepageContent.model_validate(DEFAULT_HOMEPAGE_CONTENT)
    db.add(
        SiteContent(
            id=1,
            content=content.model_dump(mode="json"),
        )
    )
    db.commit()


def get_homepage_content(db: Session) -> HomepageContent:
    record = db.get(SiteContent, 1)
    if record is None:
        raise LookupError("Homepage content has not been initialized.")
    return HomepageContent.model_validate(record.content)
