"""
Day 3 Exercises - Level 2: Intermediate"""

from  utils  import add_tax

# Exercise 4: List Operations


print("           LIST OPERATIONS")

numbers = [10, 25, 40, 15, 60, 30]
print(f"Original list: {numbers}")

print("Numbers greater than 30:")
for num in numbers:
    if num > 30:
        print(num, end=" ")
print()
numbers = sorted(numbers)
print(f"Sorted list: {numbers}")

total = sum(numbers)
average = total / len(numbers)
print(f"Sum: {total}")
print(f"Average: {average:.2f}")



# Exercise 5: Dictionary Operations

print("           DICTIONARY OPERATIONS")

products = {
    "Coffee": 150,
    "Notebook": 80,
    "Pen": 15,
    "Backpack": 950,
    "Headphones": 1200
}

print(" Our Products:")
for product, price in products.items():
    print(f"   {product:<12} -> {price} birr")

product_choice = input("\nEnter a product name to check its price: ")
price = products.get(product_choice, " Sorry, that product was not found.")
print(f"Result: {price}")



# Exercise 6: List Comprehension


print("           LIST COMPREHENSION")

numbers_1_to_20 = [n for n in range(1, 21)]
print(f"Numbers 1-20: {numbers_1_to_20}")

even_numbers_1_to_30 = [n for n in range(1, 31) if n % 2 == 0]
print(f"Even numbers 1-30: {even_numbers_1_to_30}")

odd_numbers_1_to_10 = [n for n in range(1, 11) if n % 2 != 0]
print(f"Odd numbers 1-10: {odd_numbers_1_to_10}")



# Exercise 7: Modules & Import


print("           MODULES & IMPORT")

item_price = 200
final_price = add_tax(item_price)
print(f"Price of {item_price} with default 15% tax: {final_price:.2f}")

final_price_custom = add_tax(item_price, 0.10)
print(f"Price of {item_price} with custom 10% tax: {final_price_custom:.2f}")
