from django.contrib import admin
from django.urls import path, include   # ✅ path added here

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('analytics_app.urls')),
]
