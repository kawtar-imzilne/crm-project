<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Solution à votre demande - Luxpure CRM</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 20px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px;">Luxpure CRM</h1>
            <p style="margin: 5px 0 0; opacity: 0.9;">Support client</p>
        </div>
        <div style="padding: 30px;">
            <p style="font-size: 16px; color: #333;">Bonjour <strong>{{ $clientName }}</strong>,</p>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 8px;">
                <p style="margin: 0 0 10px; color: #166534; font-weight: bold;">Ticket #{{ $ticketNumber }}</p>
                <p style="margin: 0; color: #333;"><strong>Sujet :</strong> {{ $subject }}</p>
            </div>
            
            <p style="font-size: 16px; color: #333;">Nous avons le plaisir de vous informer que votre demande a été traitée. Voici la solution apportée :</p>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #374151; line-height: 1.6;">{{ $solution }}</p>
            </div>
            
            <p style="font-size: 14px; color: #666; margin-top: 20px;">
                Si vous avez d'autres questions, n'hésitez pas à nous contacter.
            </p>
            
            <hr style="margin: 30px 0 20px; border: none; border-top: 1px solid #e5e7eb;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
                Cet email a été envoyé automatiquement. Merci de ne pas y répondre.
            </p>
        </div>
    </div>
</body>
</html>