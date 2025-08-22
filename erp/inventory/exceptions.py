from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

class InsufficientStock(Exception):
    pass

def custom_exception_handler(exc, context):
    if isinstance(exc, InsufficientStock):
        return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
    response = exception_handler(exc, context)
    if response is None:
        return Response({"detail": "Unexpected error occurred."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    return response