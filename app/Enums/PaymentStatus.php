<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case Failed = 'failed';
    case Refunded = 'refunded';

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'En attente',
            self::Confirmed => 'Confirmé',
            self::Failed => 'Échoué',
            self::Refunded => 'Remboursé',
        };
    }

    /**
     * Statuts que l'admin/commercial peut définir manuellement (sans passerelle).
     */
    public static function manualTransitions(): array
    {
        return [
            self::Pending->value => [self::Confirmed->value, self::Failed->value],
        ];
    }
}
