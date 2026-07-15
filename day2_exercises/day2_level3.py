"""
Day 2 Exercises - Level 3 """

# Exercise 9: Tip Calculator (Full Program)

print("           TIP CALCULATOR")

def calculate_tip(bill, tip_percent):
    return bill * (tip_percent / 100)

def split_bill(total, people):
    return total / people

bill_amount = float(input("Enter the bill amount: "))
tip_percent = float(input("Enter tip percentage (10, 15, or 20): "))
num_people = int(input("Enter number of people splitting the bill: "))

tip_amount = calculate_tip(bill_amount, tip_percent)
total_amount = bill_amount + tip_amount
amount_per_person = split_bill(total_amount, num_people)

print(f"💰 Tip amount: {tip_amount:.2f}")
print(f"🧾 Total amount: {total_amount:.2f}")
print(f"🙋 Each person pays: {amount_per_person:.2f}")
print("=" * 50)


# Exercise 10: Simple Quiz Game


print("           ETHIOPIA QUIZ GAME")

def check_answer(user_answer, correct_answer):
    return user_answer.strip().lower() == correct_answer.lower()

def show_result(score, total):
    print(f"\n🏁 Final Score: {score}/{total}")
    if score == total:
        print("🌟 Perfect score! Amazing job!")
    elif score >= total * 0.6:
        print("👍 Well done, good knowledge!")
    else:
        print("📖 Keep learning, you'll do better next time!")

questions = [
    ("What is the capital of Ethiopia?", "addis ababa"),
    ("Which river is the longest in Ethiopia?", "blue nile"),
    ("Ethiopia uses which unique calendar system?", "ethiopian calendar"),
    ("What is the currency of Ethiopia?", "birr"),
    ("Which mountain range is Ethiopia known for?", "simien mountains"),
]

quiz_score = 0
for question_text, correct in questions:
    user_answer = input(question_text + " ")
    if check_answer(user_answer, correct):
        quiz_score += 1

show_result(quiz_score, len(questions))
print("=" * 50)


# Exercise 11: Function with Default & Return

print("\n" + "=" * 50)
print("           FINAL PRICE CALCULATOR")
print("=" * 50)

def calculate_final_price(price, tax_rate=0.15, discount=0):
    price_after_discount = price - discount
    final_price = price_after_discount + (price_after_discount * tax_rate)
    return final_price

print(f"Price 100, default tax, no discount: {calculate_final_price(100):.2f}")
print(f"Price 100, tax 10%, no discount: {calculate_final_price(100, 0.10):.2f}")
print(f"Price 100, tax 10%, discount 20: {calculate_final_price(100, 0.10, 20):.2f}")
print("=" * 50)