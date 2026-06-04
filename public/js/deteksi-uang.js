let stream = null;
let capturedBlob = null;

function bukaKamera() {
    const video = document.getElementById('video');
    const btnCapture = document.getElementById('btnCapture');

    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
        video.srcObject = null;
        video.style.display = 'none';
        btnCapture.disabled = true;
        btnCapture.textContent = ' Ambil Foto';
        return;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(function(s) {
            stream = s;
            video.srcObject = s;
            video.style.display = 'block';
            btnCapture.disabled = false;
            btnCapture.innerHTML = '<i class="fas fa-camera-retro"></i> Ambil Foto';
            document.querySelector('.btn-camera').innerHTML = '<i class="fas fa-times"></i> Tutup Kamera';
        })
        .catch(function(err) {
            alert('Tidak dapat mengakses kamera: ' + err.message);
        });
}

function ambilFoto() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(function(blob) {
        capturedBlob = blob;
        const preview = document.getElementById('preview');
        preview.src = URL.createObjectURL(blob);
        preview.style.display = 'block';

        document.getElementById('btnDetect').disabled = false;

        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
            video.srcObject = null;
            video.style.display = 'none';
            document.getElementById('btnCapture').disabled = true;
            document.querySelector('.btn-camera').innerHTML = '<i class="fas fa-camera"></i> Buka Kamera';
        }
    }, 'image/jpeg', 0.9);
}

function previewFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    capturedBlob = file;
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('preview');
        preview.src = e.target.result;
        preview.style.display = 'block';
        document.getElementById('btnDetect').disabled = false;
    };
    reader.readAsDataURL(file);
}

function deteksiUang() {
    if (!capturedBlob) {
        alert('Ambil foto atau pilih gambar terlebih dahulu.');
        return;
    }

    const formData = new FormData();
    formData.append('image', capturedBlob, 'uang.jpg');

    const hasilDiv = document.getElementById('hasilDeteksi');
    const hasilIcon = document.getElementById('hasilIcon');
    const hasilLabel = document.getElementById('hasilLabel');
    const hasilConfidence = document.getElementById('hasilConfidence');

    hasilDiv.style.display = 'block';
    hasilIcon.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    hasilIcon.style.color = '#b8860b';
    hasilLabel.textContent = 'Memproses...';
    hasilConfidence.textContent = 'Mohon tunggu sebentar';
    document.getElementById('btnDetect').disabled = true;

    fetch('/detect-uang', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
        },
        body: formData
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        document.getElementById('btnDetect').disabled = false;

        if (data.status === 'error') {
            hasilIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
            hasilIcon.style.color = '#dc3545';
            hasilLabel.textContent = 'Error: ' + (data.message || 'Terjadi kesalahan');
            hasilConfidence.textContent = '';
            return;
        }

        const label = data.kesimpulan || 'tidak terdeteksi';
        const conf = data.detections && data.detections.length > 0
            ? (data.detections[0].confidence * 100).toFixed(1)
            : 0;

        const isAsli = label.toLowerCase() === 'asli';

        hasilIcon.innerHTML = isAsli
            ? '<i class="fas fa-check-circle"></i>'
            : '<i class="fas fa-times-circle"></i>';
        hasilIcon.style.color = isAsli ? '#28a745' : '#dc3545';
        hasilLabel.textContent = isAsli ? 'Uang Asli ✅' : (label === 'tidak terdeteksi' ? 'Tidak Terdeteksi' : 'Uang Palsu ❌');
        hasilConfidence.textContent = 'Confidence: ' + conf + '%';
    })
    .catch(function(err) {
        document.getElementById('btnDetect').disabled = false;
        hasilIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
        hasilIcon.style.color = '#dc3545';
        hasilLabel.textContent = 'Koneksi error: ' + err.message;
        hasilConfidence.textContent = 'Pastikan Flask server berjalan di port 5000';
    });
}
