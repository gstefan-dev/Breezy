using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Breezy.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddParticipantExitAndArchive : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ArchivedAt",
                table: "SessionParticipants",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ExitReason",
                table: "SessionParticipants",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "LeftAt",
                table: "SessionParticipants",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ArchivedAt",
                table: "SessionParticipants");

            migrationBuilder.DropColumn(
                name: "ExitReason",
                table: "SessionParticipants");

            migrationBuilder.DropColumn(
                name: "LeftAt",
                table: "SessionParticipants");
        }
    }
}
