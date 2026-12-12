from django.utils import timezone

from .models import Discount


def discount_banner(request):
    today = timezone.localdate()
    banner_discount = (
        Discount.objects.filter(
            is_active=True,
            show_banner=True,
            start_date__lte=today,
            end_date__gte=today,
        )
        .order_by("-start_date")
        .first()
    )

    if not banner_discount:
        return {
            "banner_discount": None,
            "banner_percent": None,
            "banner_deadline": None,
        }

    return {
        "banner_discount": banner_discount,
        "banner_percent": banner_discount.banner_percent or int(banner_discount.value),
        "banner_deadline": banner_discount.end_date.isoformat(),
    }
