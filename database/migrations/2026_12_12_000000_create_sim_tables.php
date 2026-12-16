<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ---- data induk ----
        Schema::create('sim_classes', function (Blueprint $t) {
            $t->string('kelas', 20)->primary();
            $t->string('wali_id', 20)->nullable();
            $t->string('ruang', 30)->nullable();
        });

        Schema::create('sim_students', function (Blueprint $t) {
            $t->string('nis', 20)->primary();
            $t->string('nama');
            $t->string('kelas', 20)->index();
            $t->string('nik', 20)->nullable()->index();
            $t->boolean('is_extra')->default(false);
            $t->longText('data');
        });

        Schema::create('sim_teachers', function (Blueprint $t) {
            $t->string('id', 20)->primary();
            $t->string('nama');
            $t->string('nip', 30)->nullable();
            $t->boolean('is_extra')->default(false);
            $t->longText('data');
        });

        // ---- akun dan sesi ----
        Schema::create('sim_accounts', function (Blueprint $t) {
            $t->string('akey', 80)->primary();   // peran:username
            $t->string('role', 20)->index();
            $t->string('username', 60)->index();
            $t->string('nama');
            $t->string('branch', 20)->nullable(); // bagian pengelola
            $t->string('ref', 60)->nullable();
            $t->string('password_hash');
            $t->boolean('is_off')->default(false);
            $t->boolean('is_new')->default(false);
        });

        Schema::create('sim_sessions', function (Blueprint $t) {
            $t->string('token', 64)->primary();
            $t->string('account_key', 80)->index();
            $t->unsignedBigInteger('expires_at')->index();
            $t->foreign('account_key')->references('akey')->on('sim_accounts')->cascadeOnDelete();
        });

        // ---- pengaturan (keuangan, jadwal ujian, survei, berita, inventaris, ...) ----
        Schema::create('sim_settings', function (Blueprint $t) {
            $t->string('name', 60)->primary();
            $t->longText('data');
        });

        // ---- data transaksi per siswa ----
        Schema::create('sim_payments', function (Blueprint $t) {
            $t->string('nis', 20);
            $t->unsignedSmallInteger('idx');     // 0-11 SPP Juli-Juni, 12 komite, 13 kegiatan
            $t->boolean('paid');
            $t->primary(['nis', 'idx']);
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_grades', function (Blueprint $t) {
            $t->string('nis', 20);
            $t->string('subject', 80);
            $t->unsignedSmallInteger('score');
            $t->primary(['nis', 'subject']);
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_report_notes', function (Blueprint $t) {
            $t->string('nis', 20)->primary();
            $t->text('note');
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_exam_results', function (Blueprint $t) {
            $t->string('nis', 20);
            $t->string('exam_id', 30);
            $t->longText('data');
            $t->primary(['nis', 'exam_id']);
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_survey_responses', function (Blueprint $t) {
            $t->string('nis', 20)->primary();
            $t->longText('data');
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_votes', function (Blueprint $t) {
            $t->string('nis', 20)->primary();    // satu suara per siswa
            $t->unsignedSmallInteger('candidate');
            $t->foreign('nis')->references('nis')->on('sim_students')->cascadeOnDelete();
        });

        Schema::create('sim_logs', function (Blueprint $t) {
            $t->id();
            $t->unsignedBigInteger('t')->index();
            $t->string('actor', 120);
            $t->string('message');
        });
    }

    public function down(): void
    {
        foreach (['sim_logs', 'sim_votes', 'sim_survey_responses', 'sim_exam_results', 'sim_report_notes', 'sim_grades',
                  'sim_payments', 'sim_settings', 'sim_sessions', 'sim_accounts', 'sim_teachers', 'sim_students', 'sim_classes'] as $tbl) {
            Schema::dropIfExists($tbl);
        }
    }
};
