<?php
namespace App\Notifications;

use App\Models\ContactLead;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class NewLeadNotification extends Notification
{
    use Queueable;

    public function __construct(
        protected mixed $lead,
        protected string $type = 'contact'
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $subject = match ($this->type) {
            'valuation' => '🏡 New Home Valuation Request',
            default     => '📩 New Lead: ' . ($this->lead->first_name ?? 'Unknown') . ' ' . ($this->lead->last_name ?? ''),
        };

        $lead     = $this->lead;
        $adminUrl = config('app.url') . '/admin/leads';

        return (new MailMessage)
            ->subject($subject)
            ->greeting('Hi Satish,')
            ->line("You have a new {$this->type} request from your website.")
            ->line("**Name:** {$lead->first_name} {$lead->last_name}")
            ->line("**Email:** {$lead->email}")
            ->when($lead->phone, fn($mail) => $mail->line("**Phone:** {$lead->phone}"))
            ->when($lead->message ?? null, fn($mail) => $mail->line("**Message:** {$lead->message}"))
            ->when($lead->property_address ?? null, fn($mail) => $mail->line("**Property:** {$lead->property_address}"))
            ->action('View in Admin Dashboard', $adminUrl)
            ->line('Reply promptly to maximize your conversion rate!')
            ->salutation('— Satish Kurelly Real Estate Platform');
    }
}
