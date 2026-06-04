<?php

namespace App\Observers;

use App\Models\DanaDKM;
use App\Models\Kontrak;
use App\Models\Order;
use App\Models\Penyembelihan;

class OrderObserver
{
    public function created(Order $order): void
    {
        //
    }

    public function updated(Order $order)
    {
        if (
            $order->wasChanged('status') &&
            $order->status === 'disetujui'
        ) {
            if ($order->penyembelihan()->exists()) {
                return;
            }

            $pelaksanaanId = $this->getPelaksanaanAktif();

            Penyembelihan::create([
                'order_id'       => $order->id,
                'pelaksanaan_id' => $pelaksanaanId,
                'status'         => 'menunggu penyembelihan',
            ]);

            if ($order->tipe_pendaftaran === 'transfer') {
                DanaDKM::create([
                    'order_id'       => $order->id,
                    'sumber_dana'    => 'transfer peserta kurban',
                    'jumlah_dana'    => $order->total_harga,
                    'keterangan'     => 'pembayaran kurban peserta ' . $order->user->name,
                ]);
            }

            $this->generateKontrak($order, $pelaksanaanId);
        }
    }

    protected function generateKontrak(Order $order, ?int $pelaksanaanId)
    {
        $nomorKontrak = 'KTR/' . now()->format('Y/m/') . str_pad($order->id, 4, '0', STR_PAD_LEFT);

        $kontrak = Kontrak::create([
            'order_id' => $order->id,
            'nomor_kontrak' => $nomorKontrak,
        ]);

        try {
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.kontrak', [
                'kontrak' => $kontrak,
                'order' => $order,
                'peserta' => $order->peserta,
                'pelaksanaan' => \App\Models\Pelaksanaan::find($pelaksanaanId),
            ]);

            $filename = 'kontrak_' . $order->id . '_' . time() . '.pdf';
            $path = 'kontrak/' . $filename;
            $pdf->save(storage_path('app/public/' . $path));

            $kontrak->update(['file_path' => $path]);
        } catch (\Throwable $e) {
            \Log::error('Generate Kontrak Error', [
                'order_id' => $order->id,
                'message' => $e->getMessage(),
            ]);
        }
    }

    protected function getPelaksanaanAktif(): ?int
    {
        return \App\Models\Pelaksanaan::whereDate('penyembelihan', '>=', now()->toDateString())
            ->orderBy('penyembelihan', 'asc')
            ->value('id');
    }

    public function deleted(Order $order): void
    {
        //
    }

    public function restored(Order $order): void
    {
        //
    }

    public function forceDeleted(Order $order): void
    {
        //
    }
}
