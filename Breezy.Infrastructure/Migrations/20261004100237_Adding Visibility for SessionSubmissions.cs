using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Breezy.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddingVisibilityforSessionSubmissions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Visibility",
                table: "Sessions",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Visibility",
                table: "Sessions");
        }
    }
}
