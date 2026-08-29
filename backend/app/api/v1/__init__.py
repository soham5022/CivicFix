from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.reports import router as reports_router
from app.api.v1.incidents import router as incidents_router
from app.api.v1.ai import router as ai_router
from app.api.v1.map import router as map_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.admin import router as admin_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
api_router.include_router(reports_router, prefix="/reports", tags=["Reports"])
api_router.include_router(incidents_router, prefix="/incidents", tags=["Incidents"])
api_router.include_router(ai_router, prefix="/ai", tags=["AI & Vision"])
api_router.include_router(map_router, prefix="/map", tags=["Spatial & Maps"])
api_router.include_router(analytics_router, prefix="/analytics", tags=["Analytics & KPIs"])
api_router.include_router(notifications_router, prefix="/notifications", tags=["Notifications"])
api_router.include_router(admin_router, prefix="/admin", tags=["Administration"])
