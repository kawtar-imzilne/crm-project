<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Manual = 'manual';
    case Bank = 'bank';
    case Cash = 'cash';
    case Card = 'card';

    public static function values(): array
    {
        return array_map(fn (self $method) => $method->value, self::cases());
    }

    public function label(): string
    {
        return match ($this) {
            self::Manual => 'Manuel',
            self::Bank => 'Virement bancaire',
            self::Cash => 'Espèces',
            self::Card => 'Carte bancaire',
        };
    }
}
