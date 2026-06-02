<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation d'email</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#334155;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6; width:100%;">
        <tr>
            <td align="center" style="padding: 24px 12px;">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 60px rgba(15, 23, 42, 0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 32px 32px 24px; color:#ffffff; text-align:left;">
                            <p style="margin:0; font-size:14px; opacity:.85; letter-spacing:.08em; text-transform:uppercase;">CRM Luxpur</p>
                            <h1 style="margin:12px 0 0; font-size:26px; line-height:1.15; font-weight:700;">Confirmez votre adresse email</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px;">
                            <p style="margin:0 0 16px; font-size:16px; line-height:1.7;">Bonjour <strong>{{ $user->prenom }} {{ $user->nom }}</strong>,</p>
                            <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#64748b;">Merci de vous être inscrit sur CRM Luxpur. Pour activer votre compte, veuillez confirmer votre adresse email en cliquant sur le bouton ci-dessous.</p>

                            <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%;">
                                <tr>
                                    <td align="center" style="padding: 16px 0;">
                                        <a href="{{ $url }}" style="display:inline-block; padding:14px 32px; background:linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); color:#ffffff; text-decoration:none; border-radius:12px; font-size:16px; font-weight:600; box-shadow:0 8px 24px rgba(79, 70, 229, 0.3);">Confirmer mon email</a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:24px 0 0; font-size:14px; line-height:1.7; color:#94a3b8;">Si vous n'avez pas créé de compte, ignorez cet email.</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 32px 32px 24px; background:#f8fafc; color:#64748b; font-size:14px; line-height:1.7; text-align:center;">
                            <p style="margin:0 0 4px;">Merci de votre confiance.</p>
                            <p style="margin:0;">CRM Luxpur — Gestion 360° de vos leads</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
