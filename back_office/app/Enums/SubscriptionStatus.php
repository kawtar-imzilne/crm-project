<?php

namespace App\Enums;

enum SubscriptionStatus: string
{
    case Active = 'active';
    case Pending = 'pending';
    case Suspended = 'suspended';
    case Expired = 'expired';
    case Cancelled = 'cancelled';

    public static function values(): array
    {
        return array_map(fn(self $status) => $status->value, self::cases());
    }

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Actif',
            self::Pending => 'En attente',
            self::Suspended => 'Suspendu',
            self::Expired => 'Expiré',
            self::Cancelled => 'Annulé',
        };
    }
}
